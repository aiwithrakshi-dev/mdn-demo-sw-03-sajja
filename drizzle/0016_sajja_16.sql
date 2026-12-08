-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
-- mydesignnexus
CREATE TABLE IF NOT EXISTS `sajja_agent_tests` (`id` varchar(64) NOT NULL, `org_id` varchar(64) NOT NULL, `store_id` varchar(64) NOT NULL, `query` text NOT NULL, `agent` varchar(80) NOT NULL, `simulated` boolean NOT NULL DEFAULT true, `picks` json NOT NULL, `before` json NOT NULL, `after` json NOT NULL, `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), KEY `sajja_agent_tests_store_idx` (`store_id`), KEY `sajja_agent_tests_org_idx` (`org_id`));
