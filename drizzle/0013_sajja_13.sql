-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_edit_batches` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NOT NULL, `user_id` varchar(64) NOT NULL, `description` varchar(255) NOT NULL, `changes` json NOT NULL, `undone_at` datetime NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), KEY `sajja_edit_batches_org_idx` (`org_id`));
