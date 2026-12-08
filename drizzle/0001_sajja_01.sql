-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_organizations` (`id` varchar(64) NOT NULL, `kind` enum('agency','store_owner') NOT NULL, `name` varchar(255) NOT NULL, `settings` json NOT NULL, `watermark_on` boolean NOT NULL DEFAULT true, `skus_used` int NOT NULL DEFAULT 0, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`));
