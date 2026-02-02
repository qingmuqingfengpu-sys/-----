<template>
	<view class="fix-top-window">
		<view class="uni-header">
			<uni-stat-breadcrumb class="uni-stat-breadcrumb-on-phone" />
			<view class="uni-group">
				<input class="uni-search" type="text" v-model="keyword" @confirm="search" placeholder="搜索评论内容" />
				<button class="uni-button hide-on-phone" type="default" size="mini" @click="search">搜索</button>
			</view>
		</view>
		<view class="uni-container">
			<!-- Loading -->
			<view v-if="loading" class="loading-container">
				<text>加载中...</text>
			</view>

			<!-- Data table -->
			<uni-table v-else ref="table" :loading="loading" :emptyText="'暂无数据'" border stripe>
				<uni-tr>
					<uni-th align="center" width="60">头像</uni-th>
					<uni-th align="center" width="100">评论者</uni-th>
					<uni-th align="left">评论内容</uni-th>
					<uni-th align="left" width="200">所属帖子</uni-th>
					<uni-th align="center" width="60">点赞</uni-th>
					<uni-th align="center" width="140">评论时间</uni-th>
					<uni-th align="center" width="150">操作</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in list" :key="index">
					<uni-td align="center">
						<image :src="getAvatar(item)" style="width: 36px; height: 36px; border-radius: 50%;" mode="aspectFill"></image>
					</uni-td>
					<uni-td align="center">{{ (item.user && item.user.nickname) || '未知用户' }}</uni-td>
					<uni-td align="left">
						<view class="content-cell">
							<text class="content-text">{{ item.content }}</text>
							<view class="image-tags" v-if="item.images && item.images.length">
								<uni-tag type="primary" size="mini" :text="'图' + item.images.length"></uni-tag>
							</view>
						</view>
					</uni-td>
					<uni-td align="left">
						<text class="post-preview" @click="viewPost(item.post && item.post._id)">{{ (item.post && item.post.content) || '帖子已删除' }}</text>
					</uni-td>
					<uni-td align="center">{{ item.like_count || 0 }}</uni-td>
					<uni-td align="center">
						<uni-dateformat :threshold="[0, 0]" :date="item.create_date"></uni-dateformat>
					</uni-td>
					<uni-td align="center">
						<view class="uni-group">
							<button v-if="item.post && item.post._id" @click="viewPost(item.post._id)" class="uni-button" size="mini" type="primary">查看帖子</button>
							<button @click="deleteComment(item)" class="uni-button" size="mini" type="warn">删除</button>
						</view>
					</uni-td>
				</uni-tr>
			</uni-table>

			<!-- Pagination -->
			<view class="uni-pagination-box">
				<uni-pagination show-icon show-page-size :page-size="pageSize" v-model="currentPage"
					:total="total" @change="onPageChanged" @pageSizeChange="changeSize" />
			</view>
		</view>
		<!-- #ifndef H5 -->
		<fix-window />
		<!-- #endif -->
	</view>
</template>

<script>
const communityCoObj = uniCloud.importObject('community-co')

export default {
	data() {
		return {
			keyword: '',
			list: [],
			loading: false,
			currentPage: 1,
			pageSize: 20,
			total: 0
		}
	},
	onLoad() {
		this.loadData()
	},
	methods: {
		// Get avatar
		getAvatar(item) {
			return item.user?.avatar || '/static/default-avatar.png'
		},
		// Search
		search() {
			this.currentPage = 1
			this.loadData()
		},
		// Load data
		async loadData() {
			this.loading = true
			try {
				const res = await communityCoObj.adminListComments({
					page: this.currentPage,
					pageSize: this.pageSize,
					keyword: this.keyword
				})
				if (res.errCode === 0) {
					this.list = res.data.list
					this.total = res.data.total
				} else {
					uni.showToast({ title: res.errMsg || '加载失败', icon: 'none' })
				}
			} catch (e) {
				console.error('Load error:', e)
				uni.showToast({ title: '加载失败', icon: 'none' })
			} finally {
				this.loading = false
			}
		},
		// Page changed
		onPageChanged(e) {
			this.currentPage = e.current
			this.loadData()
		},
		// Change page size
		changeSize(pageSize) {
			this.pageSize = pageSize
			this.currentPage = 1
			this.loadData()
		},
		// View post
		viewPost(postId) {
			if (postId) {
				uni.navigateTo({ url: '../posts/detail?id=' + postId })
			}
		},
		// Delete comment
		deleteComment(item) {
			uni.showModal({
				title: '确认删除',
				content: '确定删除该评论吗？',
				success: async (res) => {
					if (res.confirm) {
						try {
							const result = await communityCoObj.adminDeleteComment(item._id)
							if (result.errCode === 0) {
								uni.showToast({ title: '已删除', icon: 'success' })
								this.loadData()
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
.loading-container {
	padding: 40px;
	text-align: center;
	color: #999;
}

.content-cell {
	max-width: 300px;
}

.content-text {
	display: block;
	word-break: break-all;
	line-height: 1.4;
}

.image-tags {
	margin-top: 5px;
}

.post-preview {
	display: block;
	max-width: 180px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	color: #007aff;
	cursor: pointer;

	&:hover {
		text-decoration: underline;
	}
}
</style>
