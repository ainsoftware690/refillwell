CREATE TABLE `store_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`request_key` text NOT NULL,
	`kind` text NOT NULL,
	`status` text NOT NULL,
	`created_at` integer NOT NULL,
	`payload` text NOT NULL,
	`fingerprint` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `store_request_retry` ON `store_requests` (`owner`,`kind`,`request_key`);--> statement-breakpoint
CREATE INDEX `store_request_history` ON `store_requests` (`owner`,`created_at`);