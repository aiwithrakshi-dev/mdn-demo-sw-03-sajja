-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_agents` (`id` varchar(64) NOT NULL, `key` varchar(80) NOT NULL, `name` varchar(120) NOT NULL, `profile` json NOT NULL, `simulated` boolean NOT NULL DEFAULT true, PRIMARY KEY (`id`), UNIQUE KEY `sajja_agents_key_unique` (`key`));
