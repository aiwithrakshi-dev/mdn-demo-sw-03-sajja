-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_password_resets` (`id` varchar(64) NOT NULL, `user_id` varchar(64) NOT NULL, `token_hash` varchar(64) NOT NULL, `expires_at` datetime NOT NULL, `used_at` datetime NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), UNIQUE KEY `sajja_password_resets_token_unique` (`token_hash`));
