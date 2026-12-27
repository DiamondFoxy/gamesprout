# How Blender looks in the videos: larger, without the start picture and hints.
import bpy

likes = bpy.context.preferences
likes.view.show_splash = False
likes.view.show_tooltips = False
likes.view.ui_scale = 1.35
likes.view.smooth_view = 250
likes.filepaths.use_auto_save_temporary_files = False
likes.filepaths.use_file_compression = True
likes.view.render_display_type = "NONE"  # A second window would not be in the film.
