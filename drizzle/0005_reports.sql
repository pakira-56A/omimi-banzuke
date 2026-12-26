CREATE TABLE "report_usages" (
	"line_key" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "report_usages_line_key_window_start_pk" PRIMARY KEY("line_key","window_start")
);
--> statement-breakpoint
CREATE TABLE "song_reports" (
	"song_id" text NOT NULL,
	"line_key" text NOT NULL,
	CONSTRAINT "song_reports_song_id_line_key_pk" PRIMARY KEY("song_id","line_key")
);
--> statement-breakpoint
ALTER TABLE "songs" ADD COLUMN "hidden_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "song_reports" ADD CONSTRAINT "song_reports_song_id_songs_id_fk" FOREIGN KEY ("song_id") REFERENCES "public"."songs"("id") ON DELETE cascade ON UPDATE no action;