-- Admin y Ricardo Silva quedan como super admin. El resto de cuentas
-- que ya eran ADMIN también, porque ese era el único perfil con acceso total.
UPDATE "User"
SET "role" = 'SUPER_ADMIN'
WHERE "role" = 'ADMIN'
   OR lower(btrim("name")) IN ('admin', 'ricardo silva');

ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'SUPER_ADMIN';
