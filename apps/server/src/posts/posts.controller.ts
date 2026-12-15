import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import {
  CurrentAppUser,
  type CurrentAppUserValue,
} from "../auth/current-app-user.decorator";
import { CreatePostDto } from "./dto/create-post.dto";
import { PostFeedQueryDto, PostIdParamsDto } from "./dto/post-params.dto";
import { PostFeedResponseDto, PostResponseDto } from "./dto/post-response.dto";
import { PostsService } from "./posts.service";

@ApiTags("Posts")
@Controller("posts")
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @ApiOperation({ summary: "Create and publish a post with uploaded media" })
  @ApiCreatedResponse({ type: PostResponseDto })
  create(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Body() body: CreatePostDto,
  ) {
    return this.postsService.create(user.id, body);
  }

  @Get()
  @ApiOperation({ summary: "Get the public post feed" })
  @ApiOkResponse({ type: PostFeedResponseDto })
  findAll(@Query() query: PostFeedQueryDto) {
    return this.postsService.findAll(query);
  }

  @Get(":postId")
  @ApiOperation({ summary: "Get a post by ID" })
  @ApiOkResponse({ type: PostResponseDto })
  findOne(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: PostIdParamsDto,
  ) {
    console.log(user);
    return this.postsService.findOne(user.id, params.postId);
  }

  @Post(":postId/publish")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Publish a draft after all media are ready" })
  @ApiOkResponse({ type: PostResponseDto })
  publish(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: PostIdParamsDto,
  ) {
    return this.postsService.publish(user.id, params.postId);
  }

  @Delete(":postId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a post and clean up its R2 objects" })
  @ApiNoContentResponse()
  async remove(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: PostIdParamsDto,
  ): Promise<void> {
    await this.postsService.remove(user.id, params.postId);
  }
}
