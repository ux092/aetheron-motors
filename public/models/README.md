# 3D Models Directory

Place licensed `.glb` or `.gltf` automotive models in this folder (for example: `v12-apex.glb`).
Then attach the path `/models/v12-apex.glb` to the corresponding vehicle in **Supabase** (`public.cars.model_3d_url`) or via the **Admin Dashboard**.

When `model_3d_url` is empty or fails to load, the showroom automatically renders the real-time procedural Three.js hypercar model with full paint, wheels, calipers, lights, dihedral doors, and interior customization.
