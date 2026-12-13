"""Renders 3D de los ambientes (Blender / Cycles), basados en las terminaciones reales:
porcelanato gris, paredes blancas, ventanales de piso a techo, cocina en roble con granito negro.

Uso: python escenas.py <escena> <salida.jpg> [ancho] [muestras]
"""
import math
import random
import sys

import bpy
from mathutils import Vector

# ---------------------------------------------------------------- utilidades

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def hex2rgb(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    # sRGB -> lineal
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)


def material(nombre, color, rough=0.5, metal=0.0, trans=0.0, ior=1.45, coat=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = hex2rgb(color) if isinstance(color, str) else color
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Transmission Weight"].default_value = trans
    p.inputs["IOR"].default_value = ior
    p.inputs["Coat Weight"].default_value = coat
    return m


def mat_porcelanato():
    m = bpy.data.materials.new("porcelanato")
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.0
    brick.inputs["Scale"].default_value = 1 / 0.6  # baldosas de 60 cm (en metros, usando Object coords)
    brick.inputs["Mortar Size"].default_value = 0.004
    brick.inputs["Brick Width"].default_value = 1.0
    brick.inputs["Row Height"].default_value = 1.0
    brick.inputs["Color1"].default_value = hex2rgb("#8f8e8a")
    brick.inputs["Color2"].default_value = hex2rgb("#979692")
    brick.inputs["Mortar"].default_value = hex2rgb("#6b6a67")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.0
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 0.12
    nt.links.new(tc.outputs["Object"], brick.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], mix.inputs["A"])
    nt.links.new(noise.outputs["Color"], mix.inputs["B"])
    nt.links.new(mix.outputs["Result"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.22
    return m


def mat_madera(nombre="roble", base="#bb8f60", oscuro="#a47a4e", escala=28.0, rough=0.45):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1, 1, 14)
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = escala
    wave.inputs["Distortion"].default_value = 2.5
    wave.inputs["Detail"].default_value = 3
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = hex2rgb(oscuro)
    ramp.color_ramp.elements[1].color = hex2rgb(base)
    nt.links.new(tc.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = rough
    return m


def mat_granito():
    m = bpy.data.materials.new("granito")
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 180
    noise.inputs["Detail"].default_value = 4
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.55
    ramp.color_ramp.elements[0].color = hex2rgb("#141518")
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[1].color = hex2rgb("#8a8a8a")
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.12
    return m


def mat_emision(nombre, color, fuerza):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = hex2rgb(color)
    e.inputs["Strength"].default_value = fuerza
    nt.links.new(e.outputs["Emission"], nt.nodes["Material Output"].inputs["Surface"])
    return m


def caja(nombre, x0, y0, z0, x1, y1, z1, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.name = nombre
    o.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    o.scale = (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
    o.data.materials.append(mat)
    if mat.name.startswith(("vidrio", "mampara")):
        o.visible_shadow = False  # que el sol pase por los vidrios (sin cáusticas)
    return o


def cilindro(nombre, x, y, z0, z1, r, mat, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2), vertices=verts)
    o = bpy.context.active_object
    o.name = nombre
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o


def esfera(nombre, x, y, z, r, mat, escala=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=(x, y, z), subdivisions=3)
    o = bpy.context.active_object
    o.name = nombre
    o.scale = escala
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o


# ---------------------------------------------------------------- mundo y ciudad

ALTURA_PISO = 42.0  # el departamento está en un piso alto


def mundo(sol_elev=18, sol_rot=235):
    w = bpy.data.worlds.new("mundo")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    sky = nt.nodes.new("ShaderNodeTexSky")
    for t in ("MULTIPLE_SCATTERING", "NISHITA"):
        try:
            sky.sky_type = t
            break
        except TypeError:
            pass
    sky.sun_elevation = math.radians(sol_elev)
    sky.sun_rotation = math.radians(sol_rot)
    sky.altitude = ALTURA_PISO
    try:
        sky.air_density = 1.2
        sky.aerosol_density = 2.0
    except Exception:
        pass
    sky.sun_disc = False
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 0.45

    # sol físico para sombras definidas
    bpy.ops.object.light_add(type="SUN")
    sol = bpy.context.active_object
    sol.data.energy = 6.0
    sol.data.angle = math.radians(0.8)
    sol.data.color = hex2rgb("#ffe2bf")[:3]
    # dirección del sol coherente con el cielo
    el, az = math.radians(sol_elev), math.radians(sol_rot)
    d = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
    sol.rotation_euler = d.to_track_quat("Z", "Y").to_euler()


def ciudad(semilla=3, centro=(0, 40), radio=420):
    """Ciudad baja con algunas torres, debajo de la vista del departamento."""
    random.seed(semilla)
    suelo = material("suelo", "#5f6a52", rough=1)
    caja("suelo", -2000, -2000, -ALTURA_PISO - 1, 2000, 2000, -ALTURA_PISO, suelo)
    tonos = [material(f"ed{i}", c, rough=0.85) for i, c in enumerate(["#8f897e", "#7f7a71", "#9b9488", "#75726c", "#8a8275", "#6e7174", "#978a77"])]
    arbol = material("arbol", "#4d5e3a", rough=1)
    cx, cy = centro
    for _ in range(900):
        ang = random.uniform(-math.pi * 0.95, math.pi * 0.95)
        r = random.uniform(25, radio)
        x = cx + math.sin(ang) * r
        y = cy + math.cos(ang) * r
        if y < 12:
            continue
        torre = random.random() < 0.06
        h = random.uniform(18, 36) if torre else random.uniform(3, 12)
        w = random.uniform(8, 18)
        d = random.uniform(8, 18)
        caja("ed", x, y, -ALTURA_PISO, x + w, y + d, -ALTURA_PISO + h, random.choice(tonos))
    for _ in range(500):
        x = random.uniform(-400, 400)
        y = random.uniform(15, 420)
        esfera("arbol", x, y, -ALTURA_PISO + 3, random.uniform(2.5, 4.5), arbol, (1, 1, 0.8))


# ---------------------------------------------------------------- habitación

def habitacion(ancho=5.2, fondo=6.0, alto=2.6, ventanas=(), zocalo=True):
    """Caja de ambiente. x de 0 a ancho, y de 0 a fondo (fondo = pared del fondo), z de 0 a alto.
    ventanas: lista de (pared, desde, hasta) con pared en 'fondo', 'izq', 'der'."""
    pared = material("pared", "#efeeea", rough=0.85)
    techo = material("techo", "#f4f3ef", rough=0.9)
    zoc = material("zocalo", "#55544f", rough=0.5)
    marco = material("aluminio", "#e2e2df", rough=0.35, metal=0.4)
    vidrio = material("vidrio", "#ffffff", rough=0.0, trans=1.0, ior=1.5)

    piso = caja("piso", -0.3, -0.5, -0.05, ancho + 0.3, fondo + 0.3, 0.0, mat_porcelanato())
    caja("techo", -0.3, -0.5, alto, ancho + 0.3, fondo + 0.3, alto + 0.1, techo)
    t = 0.15

    def pared_con_huecos(eje, fijo, largo, huecos):
        # eje 'x': pared paralela a x en y=fijo; eje 'y': paralela a y en x=fijo
        cortes = sorted(huecos)
        pos = 0.0
        tramos = []
        for a, b in cortes:
            tramos.append((pos, a, 0, alto))
            tramos.append((a, b, 0, 0.02))  # umbral
            tramos.append((a, b, alto - 0.05, alto))  # dintel
            pos = b
        tramos.append((pos, largo, 0, alto))
        for a, b, z0, z1 in tramos:
            if b - a < 0.001:
                continue
            if eje == "x":
                caja("pared", a, fijo, z0, b, fijo + t, z1, pared)
            else:
                caja("pared", fijo - t, a, z0, fijo, b, z1, pared) if fijo <= 0 else caja("pared", fijo, a, z0, fijo + t, b, z1, pared)
        for a, b in cortes:
            # carpintería: marco, travesaño y parantes
            if eje == "x":
                y = fijo + 0.05
                caja("vidrio", a, y, 0.02, b, y + 0.012, alto - 0.05, vidrio)
                for xa in (a, b - 0.05):
                    caja("marco", xa, y - 0.03, 0.0, xa + 0.05, y + 0.06, alto - 0.05, marco)
                n = max(1, round((b - a) / 1.3))
                for i in range(1, n):
                    xm = a + (b - a) * i / n
                    caja("marco", xm - 0.025, y - 0.03, 0.0, xm + 0.025, y + 0.06, alto - 0.05, marco)
                caja("marco", a, y - 0.03, 0.0, b, y + 0.06, 0.05, marco)
                caja("marco", a, y - 0.03, alto - 0.1, b, y + 0.06, alto - 0.05, marco)
                caja("marco", a, y - 0.03, 0.85, b, y + 0.06, 0.9, marco)
                # portal de luz
                bpy.ops.object.light_add(type="AREA", location=((a + b) / 2, fijo + 0.2, alto / 2))
                L = bpy.context.active_object
                L.data.shape = "RECTANGLE"
                L.data.size, L.data.size_y = b - a, alto
                L.rotation_euler = (math.radians(-90), 0, 0)
                L.data.cycles.is_portal = True
            else:
                x = fijo + (0.05 if fijo > 0 else -0.05)
                caja("vidrio", x, a, 0.02, x + 0.012, b, alto - 0.05, vidrio)
                for ya in (a, b - 0.05):
                    caja("marco", x - 0.03, ya, 0.0, x + 0.06, ya + 0.05, alto - 0.05, marco)
                caja("marco", x - 0.03, a, 0.0, x + 0.06, b, 0.05, marco)
                caja("marco", x - 0.03, a, alto - 0.1, x + 0.06, b, alto - 0.05, marco)
                caja("marco", x - 0.03, a, 0.85, x + 0.06, b, 0.9, marco)
                bpy.ops.object.light_add(type="AREA", location=(fijo + (0.2 if fijo > 0 else -0.2), (a + b) / 2, alto / 2))
                L = bpy.context.active_object
                L.data.shape = "RECTANGLE"
                L.data.size, L.data.size_y = b - a, alto
                L.rotation_euler = (0, math.radians(90 if fijo <= 0 else -90), math.radians(90))
                L.data.cycles.is_portal = True

    huecos = {"fondo": [], "izq": [], "der": []}
    for p, a, b in ventanas:
        huecos[p].append((a, b))
    pared_con_huecos("x", fondo, ancho, huecos["fondo"])
    pared_con_huecos("y", 0.0, fondo, huecos["izq"])
    pared_con_huecos("y", ancho, fondo, huecos["der"])
    caja("pared_frente", -0.3, -0.65, 0, ancho + 0.3, -0.5, alto, pared)  # detrás de cámara

    if zocalo:
        caja("zoc", 0, fondo - 0.012, 0, ancho, fondo, 0.08, zoc)
        caja("zoc", 0, 0, 0, 0.012, fondo, 0.08, zoc)
        caja("zoc", ancho - 0.012, 0, 0, ancho, fondo, 0.08, zoc)
    return {"pared": pared, "marco": marco, "vidrio": vidrio}


def planta(x, y, alto=1.3, r=0.35):
    maceta = material("maceta", "#d9d4ca", rough=0.7)
    hoja = material("hoja", "#3f5a33", rough=0.6)
    hoja2 = material("hoja2", "#567245", rough=0.6)
    cilindro("maceta", x, y, 0, 0.42, 0.2, maceta)
    random.seed(int(x * 100 + y))
    for i in range(46):
        a = random.uniform(0, math.tau)
        h = random.uniform(0.6, alto)
        rr = random.uniform(0.05, r)
        o = esfera("hoja", x + math.cos(a) * rr, y + math.sin(a) * rr, h, random.uniform(0.1, 0.18), random.choice([hoja, hoja2]), (1.6, 0.55, 0.12))
        o.rotation_euler = (random.uniform(-0.9, 0.9), random.uniform(-0.6, 0.6), a)


def camara(pos, mira, lente=20):
    bpy.ops.object.camera_add(location=pos)
    c = bpy.context.active_object
    d = Vector(mira) - Vector(pos)
    c.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    c.data.lens = lente
    c.data.sensor_width = 36
    bpy.context.scene.camera = c
    return c


# ---------------------------------------------------------------- escenas

def living():
    A, F = 5.4, 6.2
    m = habitacion(A, F, ventanas=[("fondo", 0.35, 5.05)])
    tela = material("tela", "#7c8577", rough=0.95)
    tela2 = material("almohadon", "#d9cdb6", rough=0.95)
    alfombra = material("alfombra", "#cdbfa7", rough=1)
    negro = material("negro", "#1d1d1d", rough=0.4, metal=0.6)
    roble = mat_madera()
    pantalla = material("pantalla", "#f1e6cf", rough=0.8, trans=0.3)
    # alfombra
    caja("alfombra", 1.0, 1.9, 0, 4.4, 4.4, 0.012, alfombra, bevel=0.005)
    # sillón de 3 cuerpos mirando a la ventana -> lo ponemos lateral (contra pared izquierda) para la foto
    x0 = 0.25
    caja("base", x0, 1.8, 0.1, x0 + 0.95, 4.4, 0.42, tela, bevel=0.04)
    caja("respaldo", x0, 1.8, 0.1, x0 + 0.25, 4.4, 0.85, tela, bevel=0.06)
    caja("brazo1", x0, 1.7, 0.1, x0 + 0.95, 1.92, 0.62, tela, bevel=0.06)
    caja("brazo2", x0, 4.28, 0.1, x0 + 0.95, 4.5, 0.62, tela, bevel=0.06)
    for y in (2.0, 2.85, 3.7):
        caja("almohadon", x0 + 0.27, y, 0.42, x0 + 0.92, y + 0.82, 0.55, tela, bevel=0.05)
    caja("almo1", x0 + 0.27, 2.2, 0.55, x0 + 0.42, 2.65, 0.95, tela2, bevel=0.06)
    caja("almo2", x0 + 0.27, 3.75, 0.55, x0 + 0.42, 4.2, 0.95, tela2, bevel=0.06)
    for y in (1.75, 4.45):
        for x in (x0 + 0.05, x0 + 0.9):
            cilindro("pata", x, y, 0, 0.1, 0.02, negro)
    # mesa ratona redonda de roble
    cilindro("mesa", 2.15, 3.1, 0.34, 0.38, 0.55, roble, 64)
    cilindro("pie", 2.15, 3.1, 0, 0.34, 0.08, roble)
    cilindro("libro", 2.0, 3.0, 0.38, 0.42, 0.13, material("libro", "#c45f3a", rough=0.6))
    cilindro("florero", 2.35, 3.25, 0.38, 0.6, 0.06, material("ceramica", "#f2efe8", rough=0.3))
    # sillón individual frente
    caja("sillon", 3.3, 2.4, 0.1, 4.1, 3.2, 0.45, tela2, bevel=0.06)
    caja("sillon_resp", 3.85, 2.4, 0.1, 4.1, 3.2, 0.85, tela2, bevel=0.06)
    # mueble bajo de TV contra pared derecha
    caja("rack", A - 0.45, 1.2, 0.1, A, 3.6, 0.55, roble, bevel=0.01)
    caja("tv", A - 0.08, 1.7, 1.0, A - 0.03, 3.1, 1.8, material("tv", "#0c0c0c", rough=0.15))
    # lámpara de pie
    cilindro("lamp_base", 0.55, 5.3, 0, 0.03, 0.18, negro)
    cilindro("lamp_vara", 0.55, 5.3, 0.03, 1.55, 0.012, negro)
    cilindro("lamp_pant", 0.55, 5.3, 1.45, 1.75, 0.2, pantalla)
    planta(4.85, 5.4, 1.6, 0.35)
    # cuadro
    caja("cuadro", A - 0.02, 4.3, 1.3, A, 5.2, 2.0, material("cuadro", "#a7795a", rough=0.8))
    camara((3.7, 0.15, 1.35), (1.9, 4.6, 1.05), lente=18)
    ciudad(semilla=4)
    mundo(sol_elev=16, sol_rot=25)


def cocina():
    A, F = 4.2, 4.6
    habitacion(A, F, ventanas=[("izq", 1.0, 3.2)])
    roble = mat_madera()
    granito = mat_granito()
    acero = material("acero", "#c8cacc", rough=0.25, metal=1)
    blanco = material("revest", "#f5f4f1", rough=0.25)
    negro = material("negro", "#1d1d1d", rough=0.4, metal=0.6)
    # bajo mesada a lo largo del fondo
    caja("bajo", 0.6, F - 0.62, 0.1, A - 0.05, F, 0.88, roble, bevel=0.004)
    caja("zocalo_mueble", 0.6, F - 0.56, 0, A - 0.05, F, 0.1, material("z", "#2b2b2b"))
    caja("mesada", 0.55, F - 0.65, 0.88, A, F, 0.91, granito, bevel=0.003)
    # puertas (ranuras)
    for x in [1.2, 1.8, 2.4, 3.0, 3.6]:
        caja("ranura", x - 0.003, F - 0.625, 0.12, x + 0.003, F - 0.6, 0.86, negro)
    # revestimiento y alacenas
    caja("revest", 0.55, F - 0.02, 0.91, A, F, 1.5, blanco)
    caja("alacena", 0.6, F - 0.36, 1.5, A - 0.05, F, 2.25, roble, bevel=0.004)
    for x in [1.3, 2.0, 2.7, 3.4]:
        caja("ranura2", x - 0.003, F - 0.365, 1.52, x + 0.003, F - 0.34, 2.23, negro)
    # bacha y grifo
    caja("bacha", 1.9, F - 0.55, 0.78, 2.7, F - 0.12, 0.905, acero)
    cilindro("grifo", 2.3, F - 0.08, 0.91, 1.25, 0.018, acero)
    caja("pico", 2.28, F - 0.3, 1.22, 2.32, F - 0.08, 1.25, acero)
    # isla
    caja("isla", 1.3, 1.9, 0.0, 3.1, 2.75, 0.88, roble, bevel=0.004)
    caja("isla_top", 1.25, 1.85, 0.88, 3.15, 2.8, 0.91, granito, bevel=0.003)
    for x in (1.7, 2.7):
        cilindro("banqueta", x, 1.5, 0.64, 0.68, 0.18, roble)
        for dx, dy in ((-0.12, -0.12), (0.12, -0.12), (-0.12, 0.12), (0.12, 0.12)):
            cilindro("pata", x + dx, 1.5 + dy, 0, 0.64, 0.012, negro)
    # objetos
    cilindro("tabla", 1.6, 2.3, 0.91, 0.93, 0.18, mat_madera("tabla", "#c79b6a", "#a57a4c"))
    esfera("limon", 1.65, 2.32, 0.96, 0.04, material("limon", "#e8c23a", rough=0.5))
    esfera("limon2", 1.56, 2.26, 0.96, 0.04, material("limon2", "#e8c23a", rough=0.5))
    cilindro("hervidor", 3.5, F - 0.3, 0.91, 1.15, 0.09, acero)
    planta(0.35, F - 0.4, 1.1, 0.25)
    # luminarias colgantes
    for x in (1.75, 2.65):
        cilindro("cable", x, 2.3, 1.85, 2.6, 0.004, negro)
        cilindro("colgante", x, 2.3, 1.7, 1.85, 0.12, negro)
        esfera("lamp", x, 2.3, 1.69, 0.05, mat_emision("luz", "#ffd9a8", 30))
    camara((3.6, 0.2, 1.45), (1.9, F, 1.0), lente=19)
    ciudad(semilla=7, centro=(-40, 10))
    mundo(sol_elev=20, sol_rot=290)


def dormitorio():
    A, F = 4.0, 4.4
    habitacion(A, F, ventanas=[("izq", 0.6, 2.2), ("fondo", 0.25, 1.4)])
    lino = material("lino", "#f2eee6", rough=0.95)
    manta = material("manta", "#b7a48a", rough=1)
    roble = mat_madera()
    roble_osc = mat_madera("roble_osc", "#8d6a48", "#6e5034")
    blanco = material("placard", "#f7f6f3", rough=0.4)
    negro = material("negro", "#1d1d1d", rough=0.4, metal=0.6)
    pantalla = material("pantalla", "#f1e6cf", rough=0.8, trans=0.3)
    # cama contra pared derecha del fondo -> respaldo en pared del fondo, centrada en x=2.4
    cx = 2.55
    caja("respaldo", cx - 0.95, F - 0.08, 0, cx + 0.95, F, 1.15, roble_osc, bevel=0.01)
    caja("base", cx - 0.82, F - 2.1, 0.15, cx + 0.82, F - 0.08, 0.38, roble, bevel=0.01)
    caja("colchon", cx - 0.8, F - 2.08, 0.38, cx + 0.8, F - 0.1, 0.6, lino, bevel=0.06)
    caja("manta", cx - 0.84, F - 2.12, 0.5, cx + 0.84, F - 1.4, 0.63, manta, bevel=0.04)
    for dx in (-0.42, 0.42):
        caja("almohada", cx + dx - 0.33, F - 0.55, 0.6, cx + dx + 0.33, F - 0.15, 0.78, lino, bevel=0.07)
    # mesas de luz
    for dx in (-1.25, 1.25):
        x = cx + dx
        if x + 0.25 > A:
            continue
        caja("mesa_luz", x - 0.25, F - 0.45, 0.25, x + 0.25, F - 0.02, 0.55, roble, bevel=0.005)
        cilindro("lamp_b", x, F - 0.25, 0.55, 0.75, 0.05, negro)
        cilindro("lamp_p", x, F - 0.25, 0.75, 0.95, 0.13, pantalla)
    # placard de dos hojas en la pared derecha
    caja("placard", A - 0.62, 0.1, 0, A, 1.75, 2.4, blanco, bevel=0.003)
    caja("junta", A - 0.625, 0.92, 0.02, A - 0.6, 0.94, 2.38, material("junta", "#c9c7c2"))
    # alfombra
    caja("alfombra", cx - 1.2, F - 3.3, 0, cx + 1.2, F - 1.2, 0.012, material("alf", "#d8cdbb", rough=1), bevel=0.004)
    planta(0.35, F - 0.35, 1.2, 0.25)
    camara((3.0, 0.25, 1.4), (1.4, F, 0.95), lente=17)
    ciudad(semilla=11, centro=(-30, 40))
    mundo(sol_elev=14, sol_rot=320)


def bano():
    A, F = 3.0, 3.2
    habitacion(A, F, ventanas=[("izq", 2.2, 2.9)])
    roble = mat_madera()
    granito = mat_granito()
    acero = material("acero", "#c8cacc", rough=0.2, metal=1)
    loza = material("loza", "#fbfbfa", rough=0.08)
    vidrio = material("mampara", "#ffffff", rough=0.0, trans=1.0)
    revest = material("revest_bano", "#e6e4df", rough=0.2)
    espejo = material("espejo", "#ffffff", rough=0.0, metal=1)
    caja("revest", 0, F - 0.02, 0, A, F, 2.2, revest)
    # vanitory flotante
    caja("vanitory", 0.6, F - 0.5, 0.45, 2.0, F - 0.02, 0.85, roble, bevel=0.004)
    caja("tapa", 0.58, F - 0.52, 0.85, 2.02, F - 0.02, 0.88, granito)
    cilindro("bacha", 1.3, F - 0.27, 0.88, 1.0, 0.2, loza)
    cilindro("grifo", 1.3, F - 0.06, 0.88, 1.15, 0.015, acero)
    cilindro("espejo", 1.3, F - 0.01, 1.2, 1.205, 0.42, espejo).rotation_euler = (math.radians(90), 0, 0)
    # ducha
    caja("mampara", A - 1.0, F - 1.1, 0, A - 0.99, F, 2.0, vidrio)
    caja("plato", A - 0.98, F - 1.1, 0, A, F, 0.03, loza)
    cilindro("ducha", A - 0.5, F - 0.12, 2.1, 2.12, 0.12, acero)
    # inodoro
    caja("inodoro", 0.15, F - 1.45, 0, 0.55, F - 0.85, 0.42, loza, bevel=0.08)
    planta(2.0, 0.7, 0.9, 0.2)
    camara((2.0, 0.15, 1.45), (1.2, F, 1.0), lente=17)
    ciudad(semilla=13, centro=(-30, 20))
    mundo(sol_elev=22, sol_rot=270)


def balcon():
    A, F = 4.6, 2.2
    roble = mat_madera("deck", "#9c7552", "#7c5a3e", escala=4, rough=0.6)
    pared = material("pared", "#efeeea", rough=0.85)
    vidrio = material("vidrio", "#ffffff", rough=0.0, trans=1.0)
    marco = material("aluminio", "#e2e2df", rough=0.35, metal=0.4)
    negro = material("negro", "#1d1d1d", rough=0.4, metal=0.6)
    tela = material("tela", "#6f7d68", rough=0.95)
    caja("deck", 0, 0, -0.05, A, F, 0, roble)
    caja("losa", -0.5, -0.5, 2.6, A + 0.3, F + 0.1, 2.8, material("losa", "#f1f0ec", rough=0.9))
    caja("pared_izq", -0.2, -0.5, 0, 0, F, 2.6, pared)
    caja("pared_fondo_parrilla", A, -0.5, 0, A + 0.2, F, 2.6, pared)
    caja("baranda", 0, F - 0.02, 0, A, F, 1.05, vidrio)
    caja("pasamanos", 0, F - 0.04, 1.05, A, F + 0.02, 1.09, marco)
    # parrilla
    caja("parrilla", A - 0.7, 0.4, 0, A, 1.6, 0.9, material("ladrillo", "#5a4a40", rough=0.9))
    caja("parrilla_boca", A - 0.69, 0.55, 0.45, A - 0.66, 1.45, 0.85, negro)
    caja("campana", A - 0.6, 0.45, 1.8, A, 1.55, 2.6, material("campana", "#3a3633", rough=0.6))
    # mesa y sillas
    cilindro("mesa", 1.9, 1.2, 0.72, 0.75, 0.42, material("mesa", "#ece8df", rough=0.4), 64)
    cilindro("pie", 1.9, 1.2, 0, 0.72, 0.03, negro)
    for x in (1.15, 2.65):
        caja("silla", x - 0.24, 0.98, 0.42, x + 0.24, 1.42, 0.47, tela, bevel=0.03)
        caja("resp", x - 0.24, 0.98, 0.47, x + 0.24, 1.03, 0.85, tela, bevel=0.03) if x < 2 else caja("resp", x - 0.24, 1.37, 0.47, x + 0.24, 1.42, 0.85, tela, bevel=0.03)
        for dx in (-0.2, 0.2):
            for dy in (1.02, 1.38):
                cilindro("pata", x + dx, dy, 0, 0.42, 0.012, negro)
    planta(0.3, 1.85, 1.2, 0.3)
    # luz cálida bajo la losa, como en un atardecer
    bpy.ops.object.light_add(type="AREA", location=(2.0, 0.8, 2.55))
    luz = bpy.context.active_object
    luz.data.size, luz.data.energy, luz.data.color = 1.2, 120, hex2rgb("#ffcf9a")[:3]
    camara((3.9, -0.35, 1.25), (1.0, F + 6, 0.9), lente=24)
    ciudad(semilla=5, centro=(0, 30))
    mundo(sol_elev=3.5, sol_rot=55)


ESCENAS = {"living": living, "cocina": cocina, "dormitorio": dormitorio, "bano": bano, "balcon": balcon}


def render(escena, salida, ancho=1600, muestras=96):
    limpiar()
    ESCENAS[escena]()
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = muestras
    s.cycles.use_denoising = True
    try:
        s.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    s.cycles.max_bounces = 6
    s.cycles.diffuse_bounces = 3
    s.cycles.glossy_bounces = 3
    s.cycles.transmission_bounces = 6
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.sample_clamp_indirect = 8
    s.render.resolution_x = ancho
    s.render.resolution_y = int(ancho * 0.625)
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = "AgX"
    try:
        s.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    s.view_settings.exposure = 0.85
    s.render.image_settings.file_format = "JPEG"
    s.render.image_settings.quality = 90
    s.render.filepath = salida
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    esc = sys.argv[1]
    out = sys.argv[2]
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
    n = int(sys.argv[4]) if len(sys.argv) > 4 else 96
    render(esc, out, w, n)
