declare namespace App {
	interface Locals {
		/** The season the page wears, set once by Base.astro. */
		season?: import("./utils/season").Season;
	}
}
