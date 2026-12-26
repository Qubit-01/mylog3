<!--
MediaSwiper 媒体轮播：
- 按结构类型展示图片与视频，支持图片缩放并控制相邻资源加载
-->
<script lang="ts" setup>
import { Keyboard, Mousewheel, Navigation, Pagination, Zoom } from 'swiper/modules';
import type SwiperInstance from 'swiper';
import { Swiper, SwiperSlide } from 'swiper/vue';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/zoom';
import { toResourceUrl } from 'shared/cos';
import type { LogMedia } from '@/api';

const { medias, initialSlide = 0 } = defineProps<{
  /**
   * 图片与视频混排列表；previewUrl 可用于生成视频封面
   * - type 为媒体类型
   * - url 为原始资源的完整 URL 或 COS object key
   * - previewUrl 为可选的轻量预览资源 URL 或 COS object key
   */
  medias: Pick<LogMedia, 'type' | 'url' | 'previewUrl'>[];
  /** 初始展示项下标，默认从第一项开始 */
  initialSlide?: number;
}>();

const emit = defineEmits<{
  /** 点击幻灯片空白区域 */
  backgroundClick: [];
}>();

/** Swiper 键盘、横向滚动、导航、分页与图片缩放模块 */
const modules = [Keyboard, Mousewheel, Navigation, Pagination, Zoom];
/** 当前展示项下标，用于限制原图与视频的加载范围 */
const current = ref(initialSlide);

/** 切换媒体时同步当前下标，并暂停离开的所有视频 */
const onSlideChange = (swiper: SwiperInstance) => {
  current.value = swiper.activeIndex;
  for (const video of swiper.el.querySelectorAll('video')) video.pause();
};
</script>

<template>
  <Swiper
    class="MediaSwiper"
    :modules="modules"
    :initial-slide="initialSlide"
    nested
    keyboard
    :mousewheel="{ forceToAxis: true }"
    :navigation="medias.length > 1"
    :pagination="medias.length > 1 ? { clickable: true } : false"
    zoom
    @slide-change="onSlideChange"
  >
    <SwiperSlide
      v-for="(media, i) in medias"
      :key="media.url"
      class="slide"
      @click.self="emit('backgroundClick')"
    >
      <!-- 只加载当前项及相邻项，避免一次性请求所有原图与视频 -->
      <template v-if="Math.abs(i - current) <= 1">
        <div
          v-if="media.type === 'image'"
          class="swiper-zoom-container"
          @click.self="emit('backgroundClick')"
        >
          <img :src="toResourceUrl(media.url)" />
        </div>
        <video
          v-else
          :src="toResourceUrl(media.url)"
          :poster="`${toResourceUrl(media.previewUrl ?? media.url)}?ci-process=snapshot&time=0&format=jpg`"
          controls
          playsinline
          preload="none"
        />
      </template>
    </SwiperSlide>
  </Swiper>
</template>

<style lang="scss" scoped>
.MediaSwiper {
  width: 100%;
  height: 100%;

  .slide {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--media-swiper-padding, 0);

    .swiper-zoom-container > img,
    > video {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
  }
}
</style>
