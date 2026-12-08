-- Funcionalidad: hora de Colombia para reportes y cierres. Aplicar con npm run migrate desde Backend.
-- Un servidor en la nube trabaja en UTC y contaría las ventas de la noche en el día siguiente.
DO $$
BEGIN
  EXECUTE format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'America/Bogota');
END
$$;
