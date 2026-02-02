<template>
	<view class="fix-top-window">
		<view class="uni-header">
			<uni-stat-breadcrumb class="uni-stat-breadcrumb-on-phone" />
			<view class="uni-group">
				<input class="uni-search" type="text" v-model="keyword" @confirm="search" placeholder="搜索帖子内容" />
				<button class="uni-button hide-on-phone" type="default" size="mini" @click="search">搜索</button>
			</view>
		</view>
		<view class="uni-container">
			<!-- Status tabs -->
			<view class="uni-stat--tab">
				<view
					v-for="(tab, index) in statusTabs"
					:key="index"
					:class="['uni-stat--tab-item', currentTab === index ? 'uni-stat--tab-item-active' : '']"
					@click="switchTab(index)"
				>
					{{ tab.name }}
				</view>
			</view>

			<!-- Loading -->
			<view v-if="loading" class="loading-container">
				<text>加载中...</text>
			</view>

			<!-- Data table -->
			<uni-table v-else ref="table" :loading="loading" :emptyText="'暂无数据'" border stripe>
				<uni-tr>
					<uni-th align="center" width="60">头像</uni-th>
					<uni-th align="center" width="100">作者</uni-th>
					<uni-th align="left">内容</uni-th>
					<uni-th align="center" width="80">类型</uni-th>
					<uni-th align="center" width="80">状态</uni-th>
					<uni-th align="center" width="60">点赞</uni-th>
					<uni-th align="center" width="60">评论</uni-th>
					<uni-th align="center" width="140">发布时间</uni-th>
					<uni-th align="center" width="240">操作</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in list" :key="index">
					<uni-td align="center">
						<image :src="getAvatar(item)" style="width: 36px; height: 36px; border-radius: 50%;" mode="aspectFill"></image>
					</uni-td>
					<uni-td align="center">{{ (item.author && item.author.nickname) || '未知用户' }}</uni-td>
					<uni-td align="left">
						<view class="content-cell">
							<text class="content-text">{{ getContentPreview(item.content) }}</text>
							<view class="media-tags" v-if="(item.images && item.images.length) || item.video">
								<uni-tag v-if="item.images && item.images.length" type="primary" size="mini" :text="'图' + item.images.length"></uni-tag>
								<uni-tag v-if="item.video" type="warning" size="mini" text="视频"></uni-tag>
							</view>
						</view>
					</uni-td>
					<uni-td align="center">
						<uni-tag v-if="item.video" type="warning" size="mini" text="视频"></uni-tag>
						<uni-tag v-else-if="item.images && item.images.length" type="primary" size="mini" text="图文"></uni-tag>
						<uni-tag v-else type="default" size="mini" text="文字"></uni-tag>
					</uni-td>
					<uni-td align="center">
						<uni-tag :type="getStatusType(item.status)" :text="getStatusText(item.status)"></uni-tag>
						<view v-if="item.is_top" class="flag-tag top-tag">置顶</view>
						<view v-if="item.is_hot" class="flag-tag hot-tag">热门</view>
					</uni-td>
					<uni-td align="center">{{ item.like_count || 0 }}</uni-td>
					<uni-td align="center">{{ item.comment_count || 0 }}</uni-td>
					<uni-td align="center">
						<uni-dateformat :threshold="[0, 0]" :date="item.create_date"></uni-dateformat>
					</uni-td>
					<uni-td align="center">
						<view class="uni-group">
							<button @click="viewDetail(item._id)" class="uni-button" size="mini" type="primary">详情</button>
							<button @click="toggleTop(item)" class="uni-button" size="mini" 
								:type="item.is_top ? 'default' : 'primary'"
								:style="item.is_top ? '' : 'background-color: #19be6b; color: #fff;'">
								{{ item.is_top ? '取消置顶' : '置顶' }}
							</button>
							<button @click="toggleHot(item)" class="uni-button" size="mini"
								:type="item.is_hot ? 'default' : 'warn'"
								:style="item.is_hot ? '' : 'background-color: #ff9900; color: #fff;'">
								{{ item.is_hot ? '取消热门' : '热门' }}
							</button>
							<button v-if="item.status !== 2" @click="deletePost(item)" class="uni-button" size="mini" type="warn">删除</button>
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
			currentTab: 0,
			statusTabs: [
				{ name: '全部', status: -1 },
				{ name: '已发布', status: 1 },
				{ name: '已删除', status: 2 }
			],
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
			return item.author?.avatar_file?.url || item.author?.avatar || '/static/default-avatar.png'
		},
		// Get content preview
		getContentPreview(content) {
			if (!content) return ''
			return content.length > 50 ? content.substring(0, 50) + '...' : content
		},
		// Get status text
		getStatusText(status) {
			const map = { 0: '审核中', 1: '已发布', 2: '已删除', 3: '未通过' }
			return map[status] || '未知'
		},
		// Get status type
		getStatusType(status) {
			const map = { 0: 'warning', 1: 'success', 2: 'error', 3: 'error' }
			return map[status] || 'default'
		},
		// Switch tab
		switchTab(index) {
			this.currentTab = index
			this.currentPage = 1
			this.loadData()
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
				const status = this.statusTabs[this.currentTab].status
				const res = await communityCoObj.adminListPosts({
					page: this.currentPage,
					pageSize: this.pageSize,
					status: status,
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
		// View detail
		viewDetail(id) {
			uni.navigateTo({ url: './detail?id=' + id })
		},
		// Toggle top
		async toggleTop(item) {
			try {
				const res = await communityCoObj.adminToggleTop(item._id)
				if (res.errCode === 0) {
					item.is_top = res.data.is_top
					uni.showToast({ title: res.data.is_top ? '已置顶' : '已取消置顶', icon: 'success' })
				} else {
					uni.showToast({ title: res.errMsg || '操作失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '操作失败', icon: 'none' })
			}
		},
		// Toggle hot
		async toggleHot(item) {
			try {
				const res = await communityCoObj.adminToggleHot(item._id)
				if (res.errCode === 0) {
					item.is_hot = res.data.is_hot
					uni.showToast({ title: res.data.is_hot ? '已设为热门' : '已取消热门', icon: 'success' })
				} else {
					uni.showToast({ title: res.errMsg || '操作失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '操作失败', icon: 'none' })
			}
		},
		// Delete post
		deletePost(item) {
			uni.showModal({
				title: '确认删除',
				content: '确定删除该帖子吗？',
				success: async (res) => {
					if (res.confirm) {
						try {
							const result = await communityCoObj.adminDeletePost(item._id)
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
.uni-stat--tab {
	display: flex;
	margin-bottom: 15px;
	border-bottom: 1px solid #eee;
}

.uni-stat--tab-item {
	padding: 10px 20px;
	cursor: pointer;
	border-bottom: 2px solid transparent;
	color: #666;

	&:hover {
		color: #007aff;
	}
}

.uni-stat--tab-item-active {
	color: #007aff;
	border-bottom-color: #007aff;
}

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

.media-tags {
	margin-top: 5px;
	display: flex;
	gap: 5px;
}

.flag-tag {
	display: inline-block;
	font-size: 10px;
	padding: 1px 4px;
	border-radius: 2px;
	margin-left: 4px;
}

.top-tag {
	background-color: #19be6b;
	color: #fff;
}

.hot-tag {
	background-color: #ff9900;
	color: #fff;
}
</style>
