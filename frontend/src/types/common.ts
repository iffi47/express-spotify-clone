export interface ArtistRef {
  _id: string;
  name: string;
  image?: string;
}

export interface AlbumRef {
  _id: string;
  title: string;
  coverImage?: string;
}

export interface UserRef {
  _id: string;
  name: string;
  profilePicture?: string;
}

/** One shape for every paginated list, whatever the endpoint calls its fields. */
export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
}

export interface ListArgs {
  search?: string;
  genre?: string;
  page: number;
  limit: number;
}

export interface SelectOption {
  id: string;
  label: string;
}

export interface MessageResponse {
  message: string;
}
