import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { Document } from "src/entities/document.entity";
import { DocumentDto } from "./dto/document.dto";
import { CreateDocumentDto } from "./dto/create-document.dto"
import { plainToInstance } from "class-transformer";
import { DocumentSortBy, ScoreFilter, SortOrder } from "./dto/filter-document.dto";

const sortColumns: Record<DocumentSortBy, string> = {
    [DocumentSortBy.ID]: "document.id",
    [DocumentSortBy.ROLL_NUMBER]: "roll.id",
    [DocumentSortBy.PAGE]: "document.page",
    [DocumentSortBy.SCORE]: "document.score"
}

@Injectable()
export class DocumentService {
    constructor(
        private readonly dataSource: DataSource,
        @InjectRepository(Document)
        private readonly documentRepository: Repository<Document>
    ) { }

    async getDocuments(
        scoreFilter?: ScoreFilter,
        version?: string,
        rollId?: number,
        textFilter?: string,
        sortBy?: DocumentSortBy,
        sortOrder?: SortOrder,
        limit: number = 45,
        offset: number = 0
    ): Promise<{ data: DocumentDto[], total: number }> {
        const query = this.documentRepository
            .createQueryBuilder("document")
            .leftJoinAndSelect("document.roll", "roll")

        if (version !== undefined) {
            query.andWhere("document.version = :version", { version })
        }

        if (rollId !== undefined) {
            query.andWhere("roll.id = :rollId", { rollId })
        }

        if (textFilter != undefined) {
            query.andWhere("document.text ILIKE :text", { text: `%${textFilter}%` })
        }

        if (scoreFilter !== undefined) {
            const comparison = scoreFilter.relation === "gt" ? ">=" : "<="
            query.andWhere(`document.score ${comparison} :score`, { score: scoreFilter.value })

        }

        const total = await query.getCount()

        query
            .orderBy(sortColumns[sortBy ?? DocumentSortBy.ID], sortOrder ?? SortOrder.ASC)
            .addOrderBy("document.id", "ASC")
            .take(limit)
            .skip(offset)


        const documents = await query.getMany()

        return { data: documents.map(document => plainToInstance(DocumentDto, document)), total }
    }

    async getDocument(id: number): Promise<DocumentDto | null> {
        const document = await this.documentRepository.findOne({ where: { id } })

        if (!document) throw new NotFoundException()

        return plainToInstance(DocumentDto, document)
    }

    async createDocument(dto: CreateDocumentDto): Promise<DocumentDto> {
        const existingDocument = await this.documentRepository.findOne({ where: { id: dto.id } })

        if (existingDocument) { throw new ConflictException('A document with this Id already exists') }

        const document = await this.documentRepository.save({
            id: dto.id,
            page: dto.page,
            score: dto.score,
            version: dto.version,
            text: dto.text,
            roll: dto.roll,
        })

        return plainToInstance(DocumentDto, document)
    }
}
