import { Type } from "class-transformer"
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export type ScoreFilter = { value: number, relation: "gt" | "lt" }

export enum DocumentSortBy {
    ID = "id",
    ROLL_NUMBER = "rollNumber",
    PAGE = "page",
    SCORE = "score"
}

export enum SortOrder {
    ASC = "ASC",
    DESC = "DESC"
}

export class FilterDocumentDto {
    @IsOptional()
    @IsString()
    version?: string

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    rollId?: number

    @IsOptional()
    @IsString()
    text?: string

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(100)
    scoregt?: number

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(100)
    scorelt?: number

    @IsOptional()
    @IsEnum(DocumentSortBy)
    sortBy?: DocumentSortBy

    @IsOptional()
    @IsEnum(SortOrder)
    sortOrder?: SortOrder

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    offset?: number
}
