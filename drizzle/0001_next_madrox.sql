CREATE TABLE `support_chats` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`origin_key` text NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`status` text NOT NULL,
	`messages` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`delivery` text DEFAULT 'pending' NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `chat_owner` ON `support_chats` (`owner`,`created`);--> statement-breakpoint
CREATE INDEX `chat_queue` ON `support_chats` (`status`,`created`);--> statement-breakpoint
CREATE INDEX `chat_email` ON `support_chats` (`email`,`created`);--> statement-breakpoint
CREATE INDEX `chat_origin` ON `support_chats` (`origin_key`,`created`);