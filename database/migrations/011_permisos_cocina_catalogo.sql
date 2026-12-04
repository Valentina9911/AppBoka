-- Funcionalidad: permisos de cocina y catálogo. Aplicar con npm run migrate desde Backend.
-- Protege las rutas /cocina, /modificadores, /productos y /categorias según la matriz de permisos.

INSERT INTO public.permisos(codigo,modulo,descripcion) VALUES
('cocina:ver','cocina','Consultar comandas de cocina'),
('cocina:actualizar','cocina','Actualizar el estado de preparación'),
('catalogo:editar','catalogo','Administrar productos, categorías y modificadores')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO public.rol_permisos(rol_id,permiso_id)
SELECT r.id,p.id FROM public.roles r CROSS JOIN public.permisos p
WHERE p.codigo IN ('cocina:ver','cocina:actualizar','catalogo:editar')
  AND (
    r.nombre='Super Admin'
    OR (r.nombre='Cocina' AND p.codigo IN ('cocina:ver','cocina:actualizar'))
    OR (r.nombre='Mesero' AND p.codigo='cocina:ver')
  )
ON CONFLICT DO NOTHING;
