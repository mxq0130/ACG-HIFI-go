<template>
	<view class="rate" :style="{ fontSize: size + 'rpx' }">
		<view class="rate__bg">★★★★★</view>
		<view class="rate__fg" :style="{ width: percent + '%' }">★★★★★</view>
	</view>
</template>

<script setup>
/**
 * RateStars 星级评分（只读，支持小数比例填充）
 * value: 0 ~ 5
 */
import { computed } from 'vue'

const props = defineProps({
	value: { type: [Number, String], default: 0 },
	size: { type: [Number, String], default: 26 }
})

const percent = computed(() => {
	const v = Number(props.value) || 0
	return Math.max(0, Math.min(100, (v / 5) * 100))
})
</script>

<style scoped>
.rate {
	position: relative;
	display: inline-block;
	line-height: 1;
	vertical-align: middle;
	letter-spacing: 2rpx;
}

.rate__bg {
	color: rgba(20, 20, 19, 0.14);
	white-space: nowrap;
}

.rate__fg {
	position: absolute;
	left: 0;
	top: 0;
	overflow: hidden;
	white-space: nowrap;
	color: #141413;
}
</style>