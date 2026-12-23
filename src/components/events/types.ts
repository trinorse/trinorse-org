import type { ContentEntry } from "emdash";
import type { Event } from "../../../emdash-env";

export interface EventLayoutProps {
	event: ContentEntry<Event>;
	/** True once the event's day is over: no calendar or directions, and a notice. */
	past: boolean;
}
