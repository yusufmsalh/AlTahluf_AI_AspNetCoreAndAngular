-- =============================================================================
--  OrgCompany Database Setup Script
--  Compatible with: SQL Server 2016+ / SQL Server LocalDB
--  Run this script in SSMS or sqlcmd against your target SQL Server instance.
--  Steps:
--    1. Creates the database (OrgCompanyDb) if it does not exist
--    2. Creates the Organizations table
--    3. Creates the Companies table with FK to Organizations
--    4. Creates the EF Core __EFMigrationsHistory table so the app does NOT
--       attempt to re-run migrations at startup
--    5. Inserts seed data  (10 Organizations + 20 Companies)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- STEP 1 — Create database if it does not exist
-- -----------------------------------------------------------------------------
IF NOT EXISTS (
    SELECT name FROM sys.databases WHERE name = N'OrgCompanyDb'
)
BEGIN
    CREATE DATABASE OrgCompanyDb;
    PRINT 'Database OrgCompanyDb created.';
END
ELSE
BEGIN
    PRINT 'Database OrgCompanyDb already exists — skipping creation.';
END
GO

USE OrgCompanyDb;
GO

-- -----------------------------------------------------------------------------
-- STEP 2 — Create Organizations table
-- -----------------------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'Organizations'
)
BEGIN
    CREATE TABLE dbo.Organizations (
        Id           INT            IDENTITY(1,1)  NOT NULL,
        Name         NVARCHAR(200)                 NOT NULL,
        Code         NVARCHAR(50)                  NOT NULL,
        Country      NVARCHAR(100)                 NOT NULL,
        Phone        NVARCHAR(50)                  NOT NULL,
        FullAddress  NVARCHAR(500)                 NOT NULL,
        CreationDate DATETIME2(7)                  NOT NULL,
        UpdatingDate DATETIME2(7)                  NULL,

        CONSTRAINT PK_Organizations PRIMARY KEY CLUSTERED (Id ASC)
    );

    -- Unique index on Code (matches EF Core model configuration)
    CREATE UNIQUE NONCLUSTERED INDEX IX_Organizations_Code
        ON dbo.Organizations (Code ASC);

    PRINT 'Table dbo.Organizations created.';
END
ELSE
BEGIN
    PRINT 'Table dbo.Organizations already exists — skipping creation.';
END
GO

-- -----------------------------------------------------------------------------
-- STEP 3 — Create Companies table
-- -----------------------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'Companies'
)
BEGIN
    CREATE TABLE dbo.Companies (
        Id             INT            IDENTITY(1,1)  NOT NULL,
        OrganizationId INT                           NOT NULL,
        Name           NVARCHAR(200)                 NOT NULL,
        Code           NVARCHAR(50)                  NOT NULL,
        Country        NVARCHAR(100)                 NOT NULL,
        Phone          NVARCHAR(50)                  NOT NULL,
        FullAddress    NVARCHAR(500)                 NOT NULL,
        CreationDate   DATETIME2(7)                  NOT NULL,
        UpdatingDate   DATETIME2(7)                  NULL,

        CONSTRAINT PK_Companies PRIMARY KEY CLUSTERED (Id ASC),

        -- FK to Organizations — RESTRICT prevents deleting an org that has companies
        CONSTRAINT FK_Companies_Organizations_OrganizationId
            FOREIGN KEY (OrganizationId)
            REFERENCES dbo.Organizations (Id)
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
    );

    -- Unique index on Code
    CREATE UNIQUE NONCLUSTERED INDEX IX_Companies_Code
        ON dbo.Companies (Code ASC);

    -- Non-unique index on FK for join performance
    CREATE NONCLUSTERED INDEX IX_Companies_OrganizationId
        ON dbo.Companies (OrganizationId ASC);

    PRINT 'Table dbo.Companies created.';
END
ELSE
BEGIN
    PRINT 'Table dbo.Companies already exists — skipping creation.';
END
GO

-- -----------------------------------------------------------------------------
-- STEP 4 — Create EF Core migrations history table
--           This prevents the app from trying to re-run migrations at startup.
-- -----------------------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = '__EFMigrationsHistory'
)
BEGIN
    CREATE TABLE dbo.__EFMigrationsHistory (
        MigrationId    NVARCHAR(150)  NOT NULL,
        ProductVersion NVARCHAR(32)   NOT NULL,
        CONSTRAINT PK___EFMigrationsHistory PRIMARY KEY (MigrationId)
    );

    -- Register the migration that matches the code-first migration file name
    INSERT INTO dbo.__EFMigrationsHistory (MigrationId, ProductVersion)
    VALUES ('20240101000000_InitialCreate', '6.0.0');

    PRINT 'Table __EFMigrationsHistory created and migration registered.';
END
ELSE
BEGIN
    -- Ensure the migration is recorded even if the table already existed
    IF NOT EXISTS (
        SELECT 1 FROM dbo.__EFMigrationsHistory
        WHERE MigrationId = '20240101000000_InitialCreate'
    )
    BEGIN
        INSERT INTO dbo.__EFMigrationsHistory (MigrationId, ProductVersion)
        VALUES ('20240101000000_InitialCreate', '6.0.0');
        PRINT 'Migration record inserted into existing __EFMigrationsHistory.';
    END
    ELSE
    BEGIN
        PRINT '__EFMigrationsHistory already contains the migration record.';
    END
END
GO

-- -----------------------------------------------------------------------------
-- STEP 5 — Seed Data
-- -----------------------------------------------------------------------------

-- ── 5a. Organizations ─────────────────────────────────────────────────────────
PRINT 'Inserting seed Organizations...';

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'GTI')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Global Tech Industries', 'GTI', 'United States', '+1-212-555-0100',
        '350 Fifth Avenue, New York, NY 10118, USA', '2024-01-01 08:00:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'EUB')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('EuroBuilders Group', 'EUB', 'Germany', '+49-30-555-0200',
        'Unter den Linden 77, 10117 Berlin, Germany', '2024-01-05 09:00:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'ASP')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Asia Pacific Holdings', 'ASP', 'Japan', '+81-3-555-0300',
        '2-1-1 Nihonbashi, Chuo-ku, Tokyo 103-0027, Japan', '2024-01-10 10:00:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'MEI')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Middle East Investments', 'MEI', 'United Arab Emirates', '+971-4-555-0400',
        'Sheikh Zayed Road, Dubai Tower 5, Floor 12, Dubai, UAE', '2024-01-15 08:30:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'AFR')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Africa Resources Corp', 'AFR', 'South Africa', '+27-11-555-0500',
        '150 Rivonia Road, Sandton, Johannesburg 2196, South Africa', '2024-01-20 09:30:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'NOR')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Nordic Solutions AS', 'NOR', 'Norway', '+47-22-555-0600',
        'Karl Johans Gate 41, 0162 Oslo, Norway', '2024-02-01 08:00:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'LAT')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Latin America Partners', 'LAT', 'Brazil', '+55-11-555-0700',
        'Avenida Paulista 1374, São Paulo - SP, 01310-100, Brazil', '2024-02-05 10:00:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'IND')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('India Tech Ventures', 'IND', 'India', '+91-22-555-0800',
        'Bandra Kurla Complex, Mumbai, Maharashtra 400051, India', '2024-02-10 09:00:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'CAD')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Canada Digital Corp', 'CAD', 'Canada', '+1-416-555-0900',
        '100 King Street West, Toronto, ON M5X 1A9, Canada', '2024-02-15 08:00:00');

IF NOT EXISTS (SELECT 1 FROM dbo.Organizations WHERE Code = 'AUS')
INSERT INTO dbo.Organizations (Name, Code, Country, Phone, FullAddress, CreationDate)
VALUES ('Australia Pacific Ltd', 'AUS', 'Australia', '+61-2-555-1000',
        '1 Martin Place, Sydney NSW 2000, Australia', '2024-02-20 07:00:00');

PRINT 'Organizations seed complete.';
GO

-- ── 5b. Companies ─────────────────────────────────────────────────────────────
PRINT 'Inserting seed Companies...';

-- Companies under GTI (Global Tech Industries)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'GTIS')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'GTI Software Solutions', 'GTIS', 'United States', '+1-212-555-0101',
       '350 Fifth Avenue Suite 100, New York, NY 10118, USA', '2024-01-10 08:00:00'
FROM dbo.Organizations o WHERE o.Code = 'GTI';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'GTIH')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'GTI Hardware Labs', 'GTIH', 'United States', '+1-212-555-0102',
       '200 West Street, New York, NY 10282, USA', '2024-01-12 09:00:00'
FROM dbo.Organizations o WHERE o.Code = 'GTI';

-- Companies under EUB (EuroBuilders Group)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'EUBC')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'EuroBuilders Construction GmbH', 'EUBC', 'Germany', '+49-30-555-0201',
       'Friedrichstrasse 100, 10117 Berlin, Germany', '2024-01-15 10:00:00'
FROM dbo.Organizations o WHERE o.Code = 'EUB';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'EUBR')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'EuroBuilders Realty France', 'EUBR', 'France', '+33-1-555-0202',
       '75 Avenue des Champs-Élysées, 75008 Paris, France', '2024-01-18 09:00:00'
FROM dbo.Organizations o WHERE o.Code = 'EUB';

-- Companies under ASP (Asia Pacific Holdings)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'ASPJ')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'AsiaPac Japan KK', 'ASPJ', 'Japan', '+81-3-555-0301',
       '3-2-3 Marunouchi, Chiyoda-ku, Tokyo 100-0005, Japan', '2024-01-20 08:00:00'
FROM dbo.Organizations o WHERE o.Code = 'ASP';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'ASPS')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'AsiaPac Singapore Pte Ltd', 'ASPS', 'Singapore', '+65-6555-0302',
       '8 Marina Boulevard, Marina Bay Financial Centre, Singapore 018981', '2024-01-22 07:30:00'
FROM dbo.Organizations o WHERE o.Code = 'ASP';

-- Companies under MEI (Middle East Investments)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'MEID')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'MEI Dubai Properties LLC', 'MEID', 'United Arab Emirates', '+971-4-555-0401',
       'DIFC Gate Building, Level 8, Dubai, UAE', '2024-01-25 09:00:00'
FROM dbo.Organizations o WHERE o.Code = 'MEI';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'MEIQ')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'MEI Qatar Ventures WLL', 'MEIQ', 'Qatar', '+974-4455-0402',
       'Al Corniche Street, West Bay, Doha, Qatar', '2024-01-28 08:30:00'
FROM dbo.Organizations o WHERE o.Code = 'MEI';

-- Companies under AFR (Africa Resources Corp)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'AFRM')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'Africa Resources Mining SA', 'AFRM', 'South Africa', '+27-11-555-0501',
       '75 Fox Street, Johannesburg 2001, South Africa', '2024-02-01 08:00:00'
FROM dbo.Organizations o WHERE o.Code = 'AFR';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'AFRN')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'Africa Resources Nigeria Ltd', 'AFRN', 'Nigeria', '+234-1-555-0502',
       'Plot 1684 Sanusi Fafunwa Street, Victoria Island, Lagos, Nigeria', '2024-02-03 09:00:00'
FROM dbo.Organizations o WHERE o.Code = 'AFR';

-- Companies under NOR (Nordic Solutions)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'NORS')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'Nordic Software AS', 'NORS', 'Norway', '+47-22-555-0601',
       'Drammensveien 60, 0271 Oslo, Norway', '2024-02-05 08:00:00'
FROM dbo.Organizations o WHERE o.Code = 'NOR';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'NORF')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'Nordic Fintech Sweden AB', 'NORF', 'Sweden', '+46-8-555-0602',
       'Kungsgatan 12, 111 35 Stockholm, Sweden', '2024-02-08 09:30:00'
FROM dbo.Organizations o WHERE o.Code = 'NOR';

-- Companies under LAT (Latin America Partners)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'LATB')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'LAT Brazil Logistics SA', 'LATB', 'Brazil', '+55-11-555-0701',
       'Rua Funchal 418, Vila Olímpia, São Paulo - SP, 04551-060, Brazil', '2024-02-10 10:00:00'
FROM dbo.Organizations o WHERE o.Code = 'LAT';

-- Companies under IND (India Tech Ventures)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'INDS')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'India Tech Software Pvt Ltd', 'INDS', 'India', '+91-22-555-0801',
       'Plot C-15, G Block, Bandra Kurla Complex, Mumbai 400051, India', '2024-02-12 09:00:00'
FROM dbo.Organizations o WHERE o.Code = 'IND';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'INDB')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'India Tech Bangalore Ltd', 'INDB', 'India', '+91-80-555-0802',
       'ITPL Main Road, Whitefield, Bengaluru, Karnataka 560066, India', '2024-02-14 08:30:00'
FROM dbo.Organizations o WHERE o.Code = 'IND';

-- Companies under CAD (Canada Digital Corp)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'CADT')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'Canada Digital Toronto Inc', 'CADT', 'Canada', '+1-416-555-0901',
       '181 Bay Street, Suite 1800, Toronto, ON M5J 2T3, Canada', '2024-02-18 08:00:00'
FROM dbo.Organizations o WHERE o.Code = 'CAD';

-- Companies under AUS (Australia Pacific Ltd)
IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'AUSS')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'AusPac Sydney Pty Ltd', 'AUSS', 'Australia', '+61-2-555-1001',
       '1 Farrer Place, Sydney NSW 2000, Australia', '2024-02-22 07:00:00'
FROM dbo.Organizations o WHERE o.Code = 'AUS';

IF NOT EXISTS (SELECT 1 FROM dbo.Companies WHERE Code = 'AUSM')
INSERT INTO dbo.Companies (OrganizationId, Name, Code, Country, Phone, FullAddress, CreationDate)
SELECT o.Id, 'AusPac Melbourne Pty Ltd', 'AUSM', 'Australia', '+61-3-555-1002',
       '120 Collins Street, Melbourne VIC 3000, Australia', '2024-02-25 08:00:00'
FROM dbo.Organizations o WHERE o.Code = 'AUS';

PRINT 'Companies seed complete.';
GO

-- -----------------------------------------------------------------------------
-- STEP 6 — Verify results
-- -----------------------------------------------------------------------------
PRINT '=== Verification ===';

SELECT 'Organizations' AS TableName, COUNT(*)  FROM dbo.Organizations
UNION ALL
SELECT 'Companies',                   COUNT(*)            FROM dbo.Companies
UNION ALL
SELECT '__EFMigrationsHistory',       COUNT(*)            FROM dbo.__EFMigrationsHistory;

PRINT 'Script completed successfully.';
GO
