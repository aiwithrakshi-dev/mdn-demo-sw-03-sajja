-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_imports` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NOT NULL, `store_id` varchar(64) NOT NULL, `source` varchar(64) NOT NULL, `rows` int NOT NULL DEFAULT 0, `errors` json NOT NULL, `status` varchar(32) NOT NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), KEY `sajja_imports_store_idx` (`store_id`), KEY `sajja_imports_org_idx` (`org_id`));
