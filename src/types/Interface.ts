export interface ApiPagination {
    total: number;
    limit: number;
    offset: number;
    total_pages: number;
    current_page: number;
    next_url: string | null;
}

export interface ArticApiRespons {
    pagination: ApiPagination;
    data: any[];
    info: any;
    config: any;
}

export interface TableArtwork {
    id: number;
    title: string;
    place_of_origin: string;
    artist_display: string;
    inscriptions: string | null;
    date_start: number;
    date_end: number;
}

export interface LazyTableState {
    first: number;
    rows: number;
    page: number;
}