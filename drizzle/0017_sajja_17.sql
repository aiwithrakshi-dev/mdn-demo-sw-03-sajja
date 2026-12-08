-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_activity` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NOT NULL, `user_id` varchar(64) NULL, `text` varchar(500) NOT NULL, `type` varchar(40) NOT NULL, `metadata` json NOT NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), KEY `sajja_activity_org_idx` (`org_id`), KEY `sajja_activity_created_idx` (`created_at`));
