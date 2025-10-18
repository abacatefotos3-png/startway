-- Migration: adiciona coluna linkedin à tabela mentores
-- Roda manualmente via cliente MySQL ou pelo script PHP em scripts/add_linkedin.php

ALTER TABLE mentores
  ADD COLUMN IF NOT EXISTS linkedin VARCHAR(255) NULL;
