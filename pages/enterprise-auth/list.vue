<template>
	<view class="fix-top-window">
		<view class="uni-header">
			<uni-stat-breadcrumb class="uni-stat-breadcrumb-on-phone" />
			<view class="uni-group">
				<input class="uni-search" type="text" v-model="query" @confirm="search" placeholder="搜索企业名称/联系人" />
				<button class="uni-button hide-on-phone" type="default" size="mini" @click="search">搜索</button>
			</view>
		</view>
		<view class="uni-container">
			<view class="uni-stat--tab">
				<view
					v-for="(tab, index) in statusTabs"
					:key="index"
					:class="['uni-stat--tab-item', currentTab === index ? 'uni-stat--tab-item-active' : '']"
					@click="switchTab(index)"
				>
					{{ tab.name }}
					<text v-if="tab.count > 0" class="tab-count">({{ tab.count }})</text>
				</view>
			</view>
			<unicloud-db ref="udb" collection="uni-id-users" :where="where" page-data="replace" :orderby="orderby"
				:getcount="true" :page-size="options.pageSize" :page-current="options.pageCurrent"
				v-slot:default="{ data, pagination, loading, error }" :options="options" loadtime="manual"
				@load="onqueryload"
				field="_id,nickname,mobile,avatar,realname_auth,register_date,is_enterprise_auth,enterprise_auth,user_role">
				<uni-table ref="table" :loading="loading" :emptyText="error.message || '暂无数据'" border stripe>
					<uni-tr>
						<uni-th align="center" width="80">头像</uni-th>
						<uni-th align="center">用户昵称</uni-th>
						<uni-th align="center">企业名称</uni-th>
						<uni-th align="center">联系人</uni-th>
						<uni-th align="center">联系电话</uni-th>
						<uni-th align="center">认证状态</uni-th>
						<uni-th align="center">提交时间</uni-th>
						<uni-th align="center" width="200">操作</uni-th>
					</uni-tr>
					<uni-tr v-for="(item, index) in data" :key="index">
						<uni-td align="center">
							<image :src="item.avatar || '/static/default-avatar.png'"
								style="width: 40px; height: 40px; border-radius: 50%;" mode="aspectFill"></image>
						</uni-td>
						<uni-td align="center">{{ item.nickname || '-' }}</uni-td>
						<uni-td align="center">{{ getEnterpriseName(item) }}</uni-td>
						<uni-td align="center">{{ getContactPerson(item) }}</uni-td>
						<uni-td align="center">{{ getContactMobile(item) }}</uni-td>
						<uni-td align="center">
							<uni-tag :type="getStatusType(item)" :text="getStatusText(item)"></uni-tag>
						</uni-td>
						<uni-td align="center">
							<uni-dateformat :threshold="[0, 0]" :date="item.register_date"></uni-dateformat>
						</uni-td>
						<uni-td align="center">
							<view class="uni-group">
								<button @click="navigateTo('./edit?id=' + item._id)" class="uni-button" size="mini"
									type="primary">查看详情</button>
								<!-- 待审核状态: 显示通过和拒绝 -->
								<template v-if="getAuthStatus(item) === 1">
									<button @click="quickApprove(item._id)"
										class="uni-button" size="mini" type="default"
										style="background-color: #18bc37; color: #fff;">通过</button>
									<button @click="quickReject(item._id)"
										class="uni-button" size="mini" type="warn">拒绝</button>
								</template>
								<!-- 已通过状态: 显示撤销通过 -->
								<template v-else-if="getAuthStatus(item) === 2">
									<button @click="quickReject(item._id)"
										class="uni-button" size="mini" type="warn">撤销认证</button>
								</template>
								<!-- 已拒绝状态: 显示重新通过 -->
								<template v-else-if="getAuthStatus(item) === 3">
									<button @click="quickApprove(item._id)"
										class="uni-button" size="mini" type="default"
										style="background-color: #18bc37; color: #fff;">通过认证</button>
								</template>
								<!-- 未认证状态: 显示通过和拒绝 -->
								<template v-else-if="getAuthStatus(item) === 0">
									<button @click="quickApprove(item._id)"
										class="uni-button" size="mini" type="default"
										style="background-color: #18bc37; color: #fff;">通过</button>
									<button @click="quickReject(item._id)"
										class="uni-button" size="mini" type="warn">拒绝</button>
								</template>
							</view>
						</uni-td>
					</uni-tr>
				</uni-table>
				<view class="uni-pagination-box">
					<uni-pagination show-icon show-page-size :page-size="pagination.size" v-model="pagination.current"
						:total="pagination.count" @change="onPageChanged" @pageSizeChange="changeSize" />
				</view>
			</unicloud-db>
		</view>
		<!-- #ifndef H5 -->
		<fix-window />
		<!-- #endif -->

		<!-- Reject popup -->
		<uni-popup ref="rejectPopup" type="dialog">
			<uni-popup-dialog type="warn" title="拒绝认证"
				:content="'确定拒绝该企业的认证申请吗？'"
				@confirm="confirmReject" @close="closeRejectPopup">
			</uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
const db = uniCloud.database()
const dbCmd = db.command

const pageSize = 20
const pageCurrent = 1

export default {
	data() {
		return {
			query: '',
			where: '',
			orderby: 'register_date desc',
			currentTab: 0,
			statusTabs: [
				{ name: '待审核', status: 'pending', count: 0 },
				{ name: '已通过', status: 2, count: 0 },
				{ name: '已拒绝', status: 3, count: 0 },
				{ name: '全部', status: -1, count: 0 }
			],
			options: {
				pageSize,
				pageCurrent
			},
			rejectId: ''
		}
	},
	onLoad() {
		this.loadTabCounts()
	},
	onReady() {
		this.buildWhere()
		this.$refs.udb.loadData()
	},
	methods: {
		// Get enterprise name
		getEnterpriseName(item) {
			if (item.realname_auth && item.realname_auth.real_name) {
				return item.realname_auth.real_name
			}
			if (item.enterprise_auth && item.enterprise_auth.enterprise_name) {
				return item.enterprise_auth.enterprise_name
			}
			return '-'
		},
		// Get contact person
		getContactPerson(item) {
			if (item.realname_auth && item.realname_auth.contact_person) {
				return item.realname_auth.contact_person
			}
			if (item.enterprise_auth) {
				return item.enterprise_auth.contact_person || item.enterprise_auth.legal_representative || '-'
			}
			return '-'
		},
		// Get contact mobile
		getContactMobile(item) {
			if (item.realname_auth && item.realname_auth.contact_mobile) {
				return item.realname_auth.contact_mobile
			}
			if (item.enterprise_auth && item.enterprise_auth.contact_mobile) {
				return item.enterprise_auth.contact_mobile
			}
			return item.mobile || '-'
		},
		// Get auth status
		getAuthStatus(item) {
			if (item.realname_auth && item.realname_auth.type === 1) {
				return item.realname_auth.auth_status || 0
			}
			if (item.enterprise_auth) {
				return item.enterprise_auth.auth_status || 0
			}
			return 0
		},
		// Get status text
		getStatusText(item) {
			const status = this.getAuthStatus(item)
			const statusMap = {
				0: '未认证',
				1: '待审核',
				2: '已通过',
				3: '已拒绝'
			}
			return statusMap[status] || '未知'
		},
		// Get status type for tag
		getStatusType(item) {
			const status = this.getAuthStatus(item)
			const typeMap = {
				0: 'default',
				1: 'warning',
				2: 'success',
				3: 'error'
			}
			return typeMap[status] || 'default'
		},
		// Switch tab
		switchTab(index) {
			this.currentTab = index
			this.options.pageCurrent = 1
			this.buildWhere()
			this.$nextTick(() => {
				this.$refs.udb.loadData()
			})
		},
		// Build where condition
		buildWhere() {
			const conditions = []

			// Base condition: only crew users (user_role = 1)
			conditions.push({ 'user_role': 1 })

			// Status filter
			const status = this.statusTabs[this.currentTab].status
			if (status === 'pending') {
				// 待审核：匹配 auth_status 为 undefined、0 或 1 的记录
				conditions.push(dbCmd.or([
					// realname_auth 存在且 auth_status 未通过
					dbCmd.and([
						{ 'realname_auth': dbCmd.exists(true) },
						dbCmd.or([
							{ 'realname_auth.auth_status': dbCmd.exists(false) },
							{ 'realname_auth.auth_status': 0 },
							{ 'realname_auth.auth_status': 1 }
						])
					]),
					// enterprise_auth 存在且 auth_status 未通过
					dbCmd.and([
						{ 'enterprise_auth': dbCmd.exists(true) },
						dbCmd.or([
							{ 'enterprise_auth.auth_status': dbCmd.exists(false) },
							{ 'enterprise_auth.auth_status': 0 },
							{ 'enterprise_auth.auth_status': 1 }
						])
					])
				]))
			} else if (status !== -1) {
				conditions.push(dbCmd.or([
					{ 'realname_auth.auth_status': status },
					{ 'enterprise_auth.auth_status': status }
				]))
			}

			// Search query
			if (this.query.trim()) {
				const queryRe = new RegExp(this.query.trim(), 'i')
				conditions.push(dbCmd.or([
					{ 'realname_auth.real_name': queryRe },
					{ 'realname_auth.contact_person': queryRe },
					{ 'enterprise_auth.enterprise_name': queryRe },
					{ 'enterprise_auth.contact_person': queryRe },
					{ 'nickname': queryRe }
				]))
			}

			this.where = dbCmd.and(conditions)
		},
		// Search
		search() {
			this.options.pageCurrent = 1
			this.buildWhere()
			this.$nextTick(() => {
				this.$refs.udb.loadData()
			})
		},
		// Load tab counts
		async loadTabCounts() {
			// Count for each status tab (crew users only)
			for (let i = 0; i < this.statusTabs.length - 1; i++) {
				const status = this.statusTabs[i].status
				try {
					let whereCondition
					if (status === 'pending') {
						// 待审核：auth_status 为 undefined、0 或 1
						whereCondition = dbCmd.and([
							{ 'user_role': 1 },
							dbCmd.or([
								dbCmd.and([
									{ 'realname_auth': dbCmd.exists(true) },
									dbCmd.or([
										{ 'realname_auth.auth_status': dbCmd.exists(false) },
										{ 'realname_auth.auth_status': 0 },
										{ 'realname_auth.auth_status': 1 }
									])
								]),
								dbCmd.and([
									{ 'enterprise_auth': dbCmd.exists(true) },
									dbCmd.or([
										{ 'enterprise_auth.auth_status': dbCmd.exists(false) },
										{ 'enterprise_auth.auth_status': 0 },
										{ 'enterprise_auth.auth_status': 1 }
									])
								])
							])
						])
					} else {
						whereCondition = dbCmd.and([
							{ 'user_role': 1 },
							dbCmd.or([
								{ 'realname_auth.auth_status': status },
								{ 'enterprise_auth.auth_status': status }
							])
						])
					}
					const res = await db.collection('uni-id-users')
						.where(whereCondition)
						.count()
					this.statusTabs[i].count = res.result.total
				} catch (e) {
					console.error('Count error:', e)
				}
			}
			// Count for "all" tab
			try {
				const res = await db.collection('uni-id-users')
					.where({ 'user_role': 1 })
					.count()
				this.statusTabs[this.statusTabs.length - 1].count = res.result.total
			} catch (e) {
				console.error('Count error:', e)
			}
		},
		// On query load
		onqueryload(data) {
			// Data processing if needed
		},
		// Change page size
		changeSize(pageSize) {
			this.options.pageSize = pageSize
			this.options.pageCurrent = 1
			this.$nextTick(() => {
				this.$refs.udb.loadData()
			})
		},
		// Page changed
		onPageChanged(e) {
			this.$refs.udb.loadData({
				current: e.current
			})
		},
		// Navigate to page
		navigateTo(url) {
			uni.navigateTo({
				url,
				events: {
					refreshData: () => {
						this.loadTabCounts()
						this.$refs.udb.loadData()
					}
				}
			})
		},
		// Quick approve
		quickApprove(id) {
			uni.showModal({
				title: '确认通过',
				content: '确定通过该企业的认证申请吗？',
				success: async (res) => {
					if (res.confirm) {
						await this.updateAuthStatus(id, 2)
					}
				}
			})
		},
		// Quick reject
		quickReject(id) {
			this.rejectId = id
			this.$refs.rejectPopup.open()
		},
		// Confirm reject
		async confirmReject() {
			await this.updateAuthStatus(this.rejectId, 3)
			this.closeRejectPopup()
		},
		// Close reject popup
		closeRejectPopup() {
			this.$refs.rejectPopup.close()
			this.rejectId = ''
		},
		// Update auth status
		async updateAuthStatus(id, status) {
			uni.showLoading({ title: '处理中...' })
			try {
				// First get user data to determine which field to update
				const userRes = await db.collection('uni-id-users').doc(id)
					.field('realname_auth,enterprise_auth')
					.get()

				const userData = userRes.result.data[0]
				let action = 'enterprise'

				if (userData.realname_auth && userData.realname_auth.type === 1) {
					action = 'realname'
				}

				// Use cloud function to bypass schema validation
				const res = await uniCloud.callFunction({
					name: 'admin-auth-review',
					data: {
						action: action,
						userId: id,
						status: status
					}
				})

				if (res.result.code !== 0) {
					throw new Error(res.result.msg)
				}

				uni.showToast({
					title: status === 2 ? '已通过' : '已拒绝',
					icon: 'success'
				})

				this.loadTabCounts()
				this.$refs.udb.loadData()
			} catch (e) {
				uni.showModal({
					title: '操作失败',
					content: e.message || '请稍后重试',
					showCancel: false
				})
			} finally {
				uni.hideLoading()
			}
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

.tab-count {
	font-size: 12px;
	color: #999;
}
</style>
