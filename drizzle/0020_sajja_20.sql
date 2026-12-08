-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_reports` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NOT NULL, `store_id` varchar(64) NULL, `period` varchar(40) NOT NULL, `html` text NOT NULL, `share_token_hash` varchar(64) NULL, `expires_at` datetime NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), KEY `sajja_reports_org_idx` (`org_id`), KEY `sajja_reports_store_idx` (`store_id`));
