// Matches mediflow-backend src/utils/sendResponse.ts exactly
export type TMeta = {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrev?: boolean;
    [key: string]: unknown;
};

export type CommonResponse<T = null> = {
    success: boolean;
    message?: string;
    data: T;
    meta?: TMeta;
};
