-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_declarations` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NOT NULL, `product_id` varchar(64) NOT NULL, `fields` json NOT NULL, `accepted_by` varchar(64) NULL, `accepted_at` datetime NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), UNIQUE KEY `sajja_declarations_product_unique` (`product_id`), KEY `sajja_declarations_org_idx` (`org_id`));
