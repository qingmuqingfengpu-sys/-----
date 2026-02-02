<template>
	<view class="uni-container">
		<view class="detail-card" v-if="formData">
			<!-- Basic user info -->
			<view class="card-section">
				<view class="section-title">用户基本信息</view>
				<view class="info-row">
					<view class="info-label">用户头像</view>
					<view class="info-value">
						<image :src="formData.avatar || '/static/default-avatar.png'"
							style="width: 60px; height: 60px; border-radius: 50%;" mode="aspectFill"></image>
					</view>
				</view>
				<view class="info-row">
					<view class="info-label">用户昵称</view>
					<view class="info-value">{{ formData.nickname || '-' }}</view>
				</view>
				<view class="info-row">
					<view class="info-label">手机号码</view>
					<view class="info-value">{{ formData.mobile || '-' }}</view>
				</view>
				<view class="info-row">
					<view class="info-label">注册时间</view>
					<view class="info-value">
						<uni-dateformat :threshold="[0, 0]" :date="formData.register_date"></uni-dateformat>
					</view>
				</view>
			</view>

			<!-- Enterprise auth info -->
			<view class="card-section">
				<view class="section-title">企业认证信息</view>
				<view class="info-row">
					<view class="info-label">企业名称</view>
					<view class="info-value">{{ enterpriseName }}</view>
				</view>
				<view class="info-row">
					<view class="info-label">营业执照号</view>
					<view class="info-value">{{ licenseNumber }}</view>
				</view>
				<view class="info-row">
					<view class="info-label">联系人</view>
					<view class="info-value">{{ contactPerson }}</view>
				</view>
				<view class="info-row">
					<view class="info-label">联系电话</view>
					<view class="info-value">{{ contactMobile }}</view>
				</view>
				<view class="info-row">
					<view class="info-label">联系邮箱</view>
					<view class="info-value">{{ contactEmail }}</view>
				</view>
				<view class="info-row">
					<view class="info-label">认证状态</view>
					<view class="info-value">
						<uni-tag :type="statusType" :text="statusText"></uni-tag>
					</view>
				</view>
				<view class="info-row" v-if="authDate">
					<view class="info-label">审核时间</view>
					<view class="info-value">
						<uni-dateformat :threshold="[0, 0]" :date="authDate"></uni-dateformat>
					</view>
				</view>
			</view>

			<!-- License image -->
			<view class="card-section">
				<view class="section-title">营业执照</view>
				<view class="license-preview" v-if="licenseUrl">
					<image :src="licenseUrl" mode="widthFix" style="width: 100%; max-width: 500px;"
						@click="previewImage(licenseUrl)"></image>
					<view class="preview-tip">点击图片查看大图</view>
				</view>
				<view v-else class="no-image">暂未上传营业执照</view>
			</view>

			<!-- ID card images (if available) -->
			<view class="card-section" v-if="idCardFront || idCardBack || idCardInHand">
				<view class="section-title">身份证照片</view>
				<view class="id-card-images">
					<view class="id-card-item" v-if="idCardFront">
						<view class="id-card-label">身份证正面</view>
						<image :src="idCardFront" mode="aspectFit" @click="previewImage(idCardFront)"></image>
					</view>
					<view class="id-card-item" v-if="idCardBack">
						<view class="id-card-label">身份证背面</view>
						<image :src="idCardBack" mode="aspectFit" @click="previewImage(idCardBack)"></image>
					</view>
					<view class="id-card-item" v-if="idCardInHand">
						<view class="id-card-label">手持身份证</view>
						<image :src="idCardInHand" mode="aspectFit" @click="previewImage(idCardInHand)"></image>
					</view>
				</view>
			</view>

			<!-- Review section -->
			<view class="card-section" v-if="authStatus === 1">
				<view class="section-title">审核操作</view>
				<view class="review-form">
					<uni-forms ref="reviewForm" :modelValue="reviewData">
						<uni-forms-item label="审核备注" name="remark">
							<uni-easyinput type="textarea" v-model="reviewData.remark" placeholder="请输入审核备注(选填)" />
						</uni-forms-item>
					</uni-forms>
				</view>
			</view>

			<!-- Action buttons -->
			<view class="uni-button-group">
				<template v-if="authStatus === 1">
					<button type="primary" class="uni-button" style="background-color: #18bc37;"
						@click="approve">通过认证</button>
					<button type="warn" class="uni-button" @click="reject">拒绝认证</button>
				</template>
				<template v-else-if="authStatus === 3">
					<button type="primary" class="uni-button" @click="resetToPending">重新审核</button>
				</template>
				<navigator open-type="navigateBack" style="margin-left: 15px;">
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
const db = uniCloud.database()

export default {
	data() {
		return {
			formDataId: '',
			formData: null,
			reviewData: {
				remark: ''
			}
		}
	},
	computed: {
		// Get auth data (from realname_auth or enterprise_auth)
		authData() {
			if (!this.formData) return null
			if (this.formData.realname_auth && this.formData.realname_auth.type === 1) {
				return this.formData.realname_auth
			}
			return this.formData.enterprise_auth || null
		},
		enterpriseName() {
			if (!this.authData) return '-'
			return this.authData.real_name || this.authData.enterprise_name || '-'
		},
		licenseNumber() {
			if (!this.authData) return '-'
			return this.authData.identity || this.authData.license_number || this.authData.enterprise_code || '-'
		},
		contactPerson() {
			if (!this.authData) return '-'
			return this.authData.contact_person || this.authData.legal_representative || '-'
		},
		contactMobile() {
			if (!this.authData) return '-'
			return this.authData.contact_mobile || this.formData.mobile || '-'
		},
		contactEmail() {
			if (!this.authData) return '-'
			return this.authData.contact_email || '-'
		},
		licenseUrl() {
			if (!this.authData) return ''
			return this.authData.license || this.authData.license_url || this.authData.business_license || ''
		},
		idCardFront() {
			if (!this.authData) return ''
			return this.authData.id_card_front || ''
		},
		idCardBack() {
			if (!this.authData) return ''
			return this.authData.id_card_back || ''
		},
		idCardInHand() {
			if (!this.authData) return ''
			return this.authData.in_hand || ''
		},
		authStatus() {
			if (!this.authData) return 0
			return this.authData.auth_status || 0
		},
		authDate() {
			if (!this.authData) return null
			return this.authData.auth_date || null
		},
		statusText() {
			const statusMap = {
				0: '未认证',
				1: '待审核',
				2: '已通过',
				3: '已拒绝'
			}
			return statusMap[this.authStatus] || '未知'
		},
		statusType() {
			const typeMap = {
				0: 'default',
				1: 'warning',
				2: 'success',
				3: 'error'
			}
			return typeMap[this.authStatus] || 'default'
		}
	},
	onLoad(e) {
		this.formDataId = e.id
		this.getDetail(e.id)
	},
	methods: {
		// Get detail
		async getDetail(id) {
			uni.showLoading({ mask: true })
			try {
				const res = await db.collection('uni-id-users')
					.doc(id)
					.field('_id,nickname,mobile,avatar,realname_auth,enterprise_auth,register_date,is_enterprise_auth')
					.get()

				if (res.result.data && res.result.data.length > 0) {
					this.formData = res.result.data[0]
				} else {
					uni.showModal({
						title: '错误',
						content: '未找到用户数据',
						showCancel: false,
						success: () => {
							uni.navigateBack()
						}
					})
				}
			} catch (e) {
				uni.showModal({
					title: '错误',
					content: e.message || '获取数据失败',
					showCancel: false
				})
			} finally {
				uni.hideLoading()
			}
		},
		// Preview image
		previewImage(url) {
			if (!url) return
			uni.previewImage({
				urls: [url],
				current: url
			})
		},
		// Approve
		approve() {
			uni.showModal({
				title: '确认通过',
				content: '确定通过该企业的认证申请吗？',
				success: async (res) => {
					if (res.confirm) {
						await this.updateAuthStatus(2)
					}
				}
			})
		},
		// Reject
		reject() {
			uni.showModal({
				title: '确认拒绝',
				content: '确定拒绝该企业的认证申请吗？',
				success: async (res) => {
					if (res.confirm) {
						await this.updateAuthStatus(3)
					}
				}
			})
		},
		// Reset to pending
		resetToPending() {
			uni.showModal({
				title: '确认操作',
				content: '确定将该认证状态重置为待审核吗？',
				success: async (res) => {
					if (res.confirm) {
						await this.updateAuthStatus(1)
					}
				}
			})
		},
		// Update auth status
		async updateAuthStatus(status) {
			uni.showLoading({ title: '处理中...' })
			try {
				let updateData = {}

				if (this.formData.realname_auth && this.formData.realname_auth.type === 1) {
					updateData = {
						'realname_auth.auth_status': status,
						'is_enterprise_auth': status === 2
					}
					if (status === 2) {
						updateData['realname_auth.auth_date'] = Date.now()
					}
					if (this.reviewData.remark) {
						updateData['realname_auth.review_remark'] = this.reviewData.remark
					}
				} else if (this.formData.enterprise_auth) {
					updateData = {
						'enterprise_auth.auth_status': status,
						'is_enterprise_auth': status === 2
					}
					if (status === 2) {
						updateData['enterprise_auth.auth_date'] = Date.now()
					}
					if (this.reviewData.remark) {
						updateData['enterprise_auth.review_remark'] = this.reviewData.remark
					}
				}

				await db.collection('uni-id-users').doc(this.formDataId).update(updateData)

				const statusTextMap = {
					1: '已重置为待审核',
					2: '认证已通过',
					3: '认证已拒绝'
				}

				uni.showToast({
					title: statusTextMap[status] || '操作成功',
					icon: 'success'
				})

				// Notify list page to refresh
				const eventChannel = this.getOpenerEventChannel()
				if (eventChannel && eventChannel.emit) {
					eventChannel.emit('refreshData')
				}

				// Refresh current page data
				await this.getDetail(this.formDataId)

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
.uni-container {
	padding: 15px;
}

.detail-card {
	background-color: #fff;
	border-radius: 8px;
	padding: 20px;
}

.card-section {
	margin-bottom: 25px;
	padding-bottom: 20px;
	border-bottom: 1px solid #eee;

	&:last-child {
		border-bottom: none;
		margin-bottom: 0;
	}
}

.section-title {
	font-size: 16px;
	font-weight: bold;
	color: #333;
	margin-bottom: 15px;
	padding-left: 10px;
	border-left: 3px solid #007aff;
}

.info-row {
	display: flex;
	padding: 10px 0;
	border-bottom: 1px dashed #f0f0f0;

	&:last-child {
		border-bottom: none;
	}
}

.info-label {
	width: 100px;
	color: #666;
	flex-shrink: 0;
}

.info-value {
	flex: 1;
	color: #333;
}

.license-preview {
	text-align: center;

	image {
		border: 1px solid #eee;
		border-radius: 4px;
		cursor: pointer;
	}
}

.preview-tip {
	font-size: 12px;
	color: #999;
	margin-top: 8px;
}

.no-image {
	color: #999;
	text-align: center;
	padding: 30px 0;
}

.id-card-images {
	display: flex;
	flex-wrap: wrap;
	gap: 15px;
}

.id-card-item {
	width: calc(33.33% - 10px);
	min-width: 150px;
	text-align: center;

	.id-card-label {
		font-size: 12px;
		color: #666;
		margin-bottom: 8px;
	}

	image {
		width: 100%;
		height: 120px;
		border: 1px solid #eee;
		border-radius: 4px;
		cursor: pointer;
	}
}

.review-form {
	padding: 10px 0;
}

.uni-button-group {
	display: flex;
	justify-content: center;
	padding-top: 20px;
	gap: 15px;
}

.loading-container {
	display: flex;
	justify-content: center;
	align-items: center;
	height: 300px;
	color: #999;
}
</style>
