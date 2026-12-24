# Chụp đám mây 3D của bản đồ thành ảnh nền trong suốt, dùng khi đổi màn.
# Chạy: blender -b --python-exit-code 1 -P may.py -- <file .png>
import bpy, os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, "../ban-do/ban-do.glb"))
sc = bpy.context.scene
for o in list(sc.objects):
    if not o.name.startswith("D_cloud"):
        bpy.data.objects.remove(o)
for m in bpy.data.materials:
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (1, 1, 1, 1)
pts = [o.matrix_world @ v.co for o in sc.objects if o.type == "MESH" for v in o.data.vertices]
c = sum(pts, pts[0] * 0) / len(pts)
W = max(p.x for p in pts) - min(p.x for p in pts)
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
cam.type, cam.ortho_scale = "ORTHO", W * 1.06
co.location, co.rotation_euler = (c.x, c.y - 20, c.z), (math.radians(90), 0, 0)
for r, e, col in (((48, -18, 25), 3.2, (1, .97, .9)), ((75, 10, -50), .8, (.75, .9, 1))):
    l = bpy.data.lights.new("s", "SUN"); l.energy, l.color, l.angle = e, col, .4
    lo = bpy.data.objects.new("s", l); lo.rotation_euler = [math.radians(q) for q in r]; sc.collection.objects.link(lo)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (.62, .86, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .75
sc.view_settings.view_transform = "Standard"
sc.render.engine = "CYCLES"; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.render.film_transparent = True; sc.render.image_settings.color_mode = "RGBA"
sc.render.resolution_x, sc.render.resolution_y = 1000, 640
sc.render.filepath = sys.argv[sys.argv.index("--") + 1]
bpy.ops.render.render(write_still=True)
