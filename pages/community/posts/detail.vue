<template>
	<view class="uni-container">
		<view class="detail-card" v-if="post">
			<!-- Author info -->
			<view class="card-section">
				<view class="section-title">作者信息</view>
				<view class="author-row">
					<image :src="getAvatar()" class="author-avatar" mode="aspectFill"></image>
					<view class="author-info">
						<text class="author-name">{{ (post.author && post.author.nickname) || '未知用户' }}</text>
						<text class="author-id">ID: {{ (post.author && post.author._id) || '-' }}</text>
					</view>
				</view>
			</view>

			<!-- Post status -->
			<view class="card-section">
				<view class="section-title">帖子状态</view>
				<view class="info-row">
					<view class="info-label">状态</view>
					<view class="info-value">
						<uni-tag :type="getStatusType()" :text="getStatusText()"></uni-tag>
						<text v-if="post.is_top" class="flag-text top">置顶</text>
						<text v-if="post.is_hot" class="flag-text hot">热门</text>
					</view>
				</view>
				<view class="info-row">
					<view class="info-label">发布时间</view>
					<view class="info-value">
						<uni-dateformat :threshold="[0, 0]" :date="post.create_date"></uni-dateformat>
					</view>
				</view>
				<view class="info-row">
					<view class="info-label">互动数据</view>
					<view class="info-value">
						浏览 {{ post.view_count || 0 }} · 
						点赞 {{ post.like_count || 0 }} · 
						评论 {{ post.comment_count || 0 }} · 
						分享 {{ post.share_count || 0 }}
					</view>
				</view>
			</view>

			<!-- Post content -->
			<view class="card-section">
				<view class="section-title">帖子内容</view>
				<view class="content-box">
					<text class="content-text">{{ post.content }}</text>
				</view>
			</view>

			<!-- Images -->
			<view class="card-section" v-if="post.images && post.images.length > 0">
				<view class="section-title">图片 ({{ post.images.length }})</view>
				<view class="image-grid">
					<image 
						v-for="(img, index) in post.images" 
						:key="index"
						:src="img.url || img"
						mode="aspectFill"
						class="post-image"
						@click="previewImage(img.url || img)"
					></image>
				</view>
			</view>

			<!-- Video -->
			<view class="card-section" v-if="post.video && post.video.url">
				<view class="section-title">视频</view>
				<view class="video-container">
					<video 
						:src="post.video.url" 
						:poster="post.video.cover"
						controls
						class="post-video"
					></video>
				</view>
			</view>

			<!-- Topics -->
			<view class="card-section" v-if="post.topics && post.topics.length > 0">
				<view class="section-title">话题标签</view>
				<view class="topics-row">
					<uni-tag v-for="(topic, index) in post.topics" :key="index" :text="'#' + topic" type="primary" size="small"></uni-tag>
				</view>
			</view>

			<!-- Actions -->
			<view class="action-bar">
				<button @click="toggleTop" class="uni-button" :type="post.is_top ? 'default' : 'primary'">
					{{ post.is_top ? '取消置顶' : '设为置顶' }}
				</button>
				<button @click="toggleHot" class="uni-button" :type="post.is_hot ? 'default' : 'warn'" 
					:style="post.is_hot ? '' : 'background-color: #ff9900;'">
					{{ post.is_hot ? '取消热门' : '设为热门' }}
				</button>
				<button v-if="post.status !== 2" @click="deletePost" class="uni-button" type="warn">删除帖子</button>
				<navigator open-type="navigateBack">
					<button class="uni-button">返回</button>
				</navigator>
			</view>
		</view>

		<view v-else class="loading-container">
			<text>加载中...</text>
		</view>
	</view>
</template>

<script>
const communityCoObj = uniCloud.importObject('community-co')

export default {
	data() {
		return {
			postId: '',
			post: null
		}
	},
	onLoad(e) {
		if (e.id) {
			this.postId = e.id
			this.loadDetail()
		}
	},
	methods: {
		// Get avatar
		getAvatar() {
			return this.post?.author?.avatar_file?.url || this.post?.author?.avatar || '/static/default-avatar.png'
		},
		// Get status text
		getStatusText() {
			const map = { 0: '审核中', 1: '已发布', 2: '已删除', 3: '未通过' }
			return map[this.post?.status] || '未知'
		},
		// Get status type
		getStatusType() {
			const map = { 0: 'warning', 1: 'success', 2: 'error', 3: 'error' }
			return map[this.post?.status] || 'default'
		},
		// Load detail
		async loadDetail() {
			try {
				const res = await communityCoObj.getPostDetail(this.postId)
				if (res.errCode === 0) {
					this.post = res.data
				} else {
					uni.showToast({ title: res.errMsg || '加载失败', icon: 'none' })
				}
			} catch (e) {
				console.error('Load error:', e)
				uni.showToast({ title: '加载失败', icon: 'none' })
			}
		},
		// Preview image
		previewImage(url) {
			const urls = this.post.images.map(img => img.url || img)
			uni.previewImage({
				current: url,
				urls: urls
			})
		},
		// Toggle top
		async toggleTop() {
			try {
				const res = await communityCoObj.adminToggleTop(this.postId)
				if (res.errCode === 0) {
					this.post.is_top = res.data.is_top
					uni.showToast({ title: res.data.is_top ? '已置顶' : '已取消置顶', icon: 'success' })
				} else {
					uni.showToast({ title: res.errMsg || '操作失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '操作失败', icon: 'none' })
			}
		},
		// Toggle hot
		async toggleHot() {
			try {
				const res = await communityCoObj.adminToggleHot(this.postId)
				if (res.errCode === 0) {
					this.post.is_hot = res.data.is_hot
					uni.showToast({ title: res.data.is_hot ? '已设为热门' : '已取消热门', icon: 'success' })
				} else {
					uni.showToast({ title: res.errMsg || '操作失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '操作失败', icon: 'none' })
			}
		},
		// Delete post
		deletePost() {
			uni.showModal({
				title: '确认删除',
				content: '确定删除该帖子吗？此操作不可恢复。',
				success: async (res) => {
					if (res.confirm) {
						try {
							const result = await communityCoObj.adminDeletePost(this.postId)
							if (result.errCode === 0) {
								uni.showToast({ title: '已删除', icon: 'success' })
								this.post.status = 2
								// Notify list to refresh
								const eventChannel = this.getOpenerEventChannel()
								if (eventChannel && eventChannel.emit) {
									eventChannel.emit('refreshData')
								}
							} else {
								uni.showToast({ title: result.errMsg || '删除失败', icon: 'none' })
							}
						} catch (e) {
							uni.showToast({ title: '删除失败', icon: 'none' })
						}
					}
				}
			})
		}
	}
}
</script>

<style lang="scss">
.detail-card {
	background: #fff;
	border-radius: 8px;
	padding: 20px;
}

.card-section {
	margin-bottom: 20px;
	padding-bottom: 15px;
	border-bottom: 1px solid #eee;

	&:last-child {
		border-bottom: none;
	}
}

.section-title {
	font-size: 14px;
	font-weight: bold;
	color: #333;
	margin-bottom: 12px;
}

.author-row {
	display: flex;
	align-items: center;
}

.author-avatar {
	width: 50px;
	height: 50px;
	border-radius: 50%;
	margin-right: 12px;
}

.author-info {
	display: flex;
	flex-direction: column;
}

.author-name {
	font-size: 16px;
	font-weight: bold;
	color: #333;
}

.author-id {
	font-size: 12px;
	color: #999;
	margin-top: 4px;
}

.info-row {
	display: flex;
	margin-bottom: 10px;
}

.info-label {
	width: 80px;
	color: #666;
	font-size: 14px;
}

.info-value {
	flex: 1;
	color: #333;
	font-size: 14px;
}

.flag-text {
	display: inline-block;
	font-size: 12px;
	padding: 2px 6px;
	border-radius: 3px;
	margin-left: 8px;
}

.flag-text.top {
	background-color: #19be6b;
	color: #fff;
}

.flag-text.hot {
	background-color: #ff9900;
	color: #fff;
}

.content-box {
	background: #f8f8f8;
	padding: 15px;
	border-radius: 6px;
}

.content-text {
	font-size: 14px;
	line-height: 1.6;
	color: #333;
	white-space: pre-wrap;
	word-break: break-all;
}

.image-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
}

.post-image {
	width: 120px;
	height: 120px;
	border-radius: 6px;
	cursor: pointer;
}

.video-container {
	width: 100%;
	max-width: 500px;
}

.post-video {
	width: 100%;
	border-radius: 6px;
}

.topics-row {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}

.action-bar {
	display: flex;
	gap: 10px;
	margin-top: 20px;
}

.loading-container {
	padding: 40px;
	text-align: center;
	color: #999;
}
</style>
