# Encode a JPEG frame sequence to H.264 MP4 with Blender (no ffmpeg needed).
# Blender -b --factory-startup -P encode_seq.py -- <frames_dir> <out.mp4> [fps]
import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]
src, dst = a[0], a[1]
fps = int(a[2]) if len(a) > 2 else 25
files = sorted(f for f in os.listdir(src) if f.endswith('.jpg'))
sc = bpy.context.scene
sc.sequence_editor_create()
ed = sc.sequence_editor
coll = ed.strips if hasattr(ed, 'strips') else ed.sequences
strip = coll.new_image('frames', os.path.join(src, files[0]), channel=1, frame_start=1)
for f in files[1:]:
    strip.elements.append(f)
sc.render.fps = fps
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 100
sc.frame_start, sc.frame_end = 1, len(files)
r = sc.render
try:
    r.image_settings.media_type = 'VIDEO'
except Exception:
    pass
r.image_settings.file_format = 'FFMPEG'
r.ffmpeg.format = 'MPEG4'
r.ffmpeg.codec = 'H264'
r.ffmpeg.constant_rate_factor = 'HIGH'
r.ffmpeg.ffmpeg_preset = 'GOOD'
r.ffmpeg.gopsize = fps
r.ffmpeg.audio_codec = 'NONE'
sc.view_settings.view_transform = 'Standard'
r.filepath = dst
bpy.ops.render.render(animation=True)
print('ENCODED', dst, len(files), 'frames')
