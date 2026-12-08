-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_sessions` (`id` varchar(64) NOT NULL, `user_id` varchar(64) NOT NULL, `token_hash` varchar(64) NOT NULL, `expires_at` datetime NOT NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), UNIQUE KEY `sajja_sessions_token_unique` (`token_hash`), KEY `sajja_sessions_user_idx` (`user_id`));
