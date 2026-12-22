-- Add a neutral CompanyType for companies registered without an assigned business role.
ALTER TYPE "CompanyType" ADD VALUE IF NOT EXISTS 'REGISTERED';
