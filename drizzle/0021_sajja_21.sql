-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_outbox` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NULL, `kind` varchar(40) NOT NULL, `recipient` varchar(320) NOT NULL, `payload` json NOT NULL, `sent_at` datetime NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`));
