-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_invites` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NOT NULL, `email` varchar(320) NOT NULL, `role` varchar(40) NOT NULL, `token_hash` varchar(64) NOT NULL, `expires_at` datetime NOT NULL, `used_at` datetime NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), UNIQUE KEY `sajja_invites_token_unique` (`token_hash`), KEY `sajja_invites_org_idx` (`org_id`));
