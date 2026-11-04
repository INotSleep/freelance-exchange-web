// ProfileResponseDTO. The detail response also has tasks, bids and receivedReviews.
export type Profile = {
	login: string;
	name: string;
	altName: string | null;
	type: string;
	description: string | null;
	country: string;
	status: string;
	skills?: Array<string>;
	createdAt: string;
};
