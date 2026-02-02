<template>
  <view class="uni-container">
    <uni-forms ref="form" :model="formData" validateTrigger="bind" label-width="100px">
      <uni-forms-item name="publisher_id" label="发布者ID" required>
        <uni-easyinput placeholder="发布订单的用户ID(剧组方)" v-model="formData.publisher_id"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="receiver_id" label="接单者ID">
        <uni-easyinput placeholder="接单的用户ID(演员方)" v-model="formData.receiver_id"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="order_status" label="订单状态" required>
        <uni-data-checkbox v-model="formData.order_status" :localdata="formOptions.order_status_localdata"></uni-data-checkbox>
      </uni-forms-item>
      <uni-forms-item name="create_time" label="创建时间">
        <uni-datetime-picker return-type="timestamp" v-model="formData.create_time" disabled></uni-datetime-picker>
      </uni-forms-item>
      <uni-forms-item name="meeting_location_name" label="集合地点" required>
        <uni-easyinput placeholder="集合地点的名称或地址" v-model="formData.meeting_location_name" trim="both"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="meeting_time" label="集合时间" required>
        <uni-datetime-picker return-type="timestamp" v-model="formData.meeting_time"></uni-datetime-picker>
      </uni-forms-item>
      <uni-forms-item name="gender_requirement" label="性别要求">
        <uni-data-checkbox v-model="formData.gender_requirement" :localdata="formOptions.gender_requirement_localdata"></uni-data-checkbox>
      </uni-forms-item>
      <uni-forms-item name="height_min" label="最低身高">
        <uni-easyinput placeholder="最低身高要求(cm),0表示不限" type="number" v-model="formData.height_min"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="height_max" label="最高身高">
        <uni-easyinput placeholder="最高身高要求(cm),0表示不限" type="number" v-model="formData.height_max"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="price_type" label="计费方式">
        <uni-data-checkbox v-model="formData.price_type" :localdata="formOptions.price_type_localdata"></uni-data-checkbox>
      </uni-forms-item>
      <uni-forms-item name="price_amount" label="金额">
        <uni-easyinput placeholder="金额(分为单位)" type="number" v-model="formData.price_amount"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="order_type" label="订单类型">
        <uni-data-checkbox v-model="formData.order_type" :localdata="formOptions.order_type_localdata"></uni-data-checkbox>
      </uni-forms-item>
      <uni-forms-item name="people_needed" label="需要人数">
        <uni-easyinput placeholder="需要的演员人数" type="number" v-model="formData.people_needed"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="role_description" label="角色描述">
        <uni-easyinput placeholder="角色/工作内容描述" v-model="formData.role_description" trim="both"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="cancel_reason" label="取消原因">
        <uni-easyinput placeholder="订单取消的原因" v-model="formData.cancel_reason" trim="both"></uni-easyinput>
      </uni-forms-item>
      <uni-forms-item name="remark" label="备注">
        <uni-easyinput placeholder="其他备注信息" v-model="formData.remark" trim="both"></uni-easyinput>
      </uni-forms-item>
      <view class="uni-button-group">
        <button type="primary" class="uni-button" style="width: 100px;" @click="submit">提交</button>
        <navigator open-type="navigateBack" style="margin-left: 15px;">
          <button class="uni-button" style="width: 100px;">返回</button>
        </navigator>
      </view>
    </uni-forms>
  </view>
</template>

<script>
  import { validator } from '../../js_sdk/validator/orders.js';

  const db = uniCloud.database();
  const dbCmd = db.command;
  const dbCollectionName = 'orders';

  function getValidator(fields) {
    let result = {}
    for (let key in validator) {
      if (fields.includes(key)) {
        result[key] = validator[key]
      }
    }
    return result
  }

  export default {
    data() {
      let formData = {
        "publisher_id": "",
        "receiver_id": "",
        "receivers": [],
        "applicants": [],
        "order_status": 0,
        "create_time": null,
        "update_time": null,
        "meeting_location_name": "",
        "meeting_location": null,
        "meeting_time": null,
        "gender_requirement": 0,
        "height_min": 0,
        "height_max": 0,
        "body_type": [],
        "special_skills": [],
        "welfare_tags": [],
        "price_type": "",
        "price_amount": null,
        "order_type": "",
        "start_off_time": null,
        "tracking_started": false,
        "tracking_start_time": null,
        "actor_cancel_reason": "",
        "arrive_time": null,
        "finish_time": null,
        "cancel_time": null,
        "cancel_reason": "",
        "cancel_by": "",
        "people_needed": 1,
        "role_description": "",
        "poster": [],
        "remark": "",
        "publisher_rating": null,
        "receiver_rating": null
      }
      return {
        formData,
        formDataId: '',
        formOptions: {
          "order_status_localdata": [
            {
              "text": "待接单",
              "value": 0
            },
            {
              "text": "进行中",
              "value": 1
            },
            {
              "text": "待支付",
              "value": 2
            },
            {
              "text": "已完成",
              "value": 3
            },
            {
              "text": "已取消",
              "value": 4
            }
          ],
          "gender_requirement_localdata": [
            {
              "text": "不限",
              "value": 0
            },
            {
              "text": "男",
              "value": 1
            },
            {
              "text": "女",
              "value": 2
            }
          ],
          "price_type_localdata": [
            {
              "text": "按天",
              "value": "daily"
            },
            {
              "text": "按时",
              "value": "hourly"
            }
          ],
          "order_type_localdata": [
            {
              "text": "即时单",
              "value": "immediate"
            },
            {
              "text": "预约单",
              "value": "reservation"
            }
          ]
        },
        rules: {
          ...getValidator(Object.keys(formData))
        }
      }
    },
    onLoad(e) {
      if (e.id) {
        const id = e.id
        this.formDataId = id
        this.getDetail(id)
      }
    },
    onReady() {
      this.$refs.form.setRules(this.rules)
    },
    methods: {
      submit() {
        uni.showLoading({
          mask: true
        })
        this.$refs.form.validate().then((res) => {
          return this.submitForm(res)
        }).catch(() => {
        }).finally(() => {
          uni.hideLoading()
        })
      },
      submitForm(value) {
        value.update_time = Date.now()
        return db.collection(dbCollectionName).doc(this.formDataId).update(value).then((res) => {
          uni.showToast({
            title: '修改成功'
          })
          this.getOpenerEventChannel().emit('refreshData')
          setTimeout(() => uni.navigateBack(), 500)
        }).catch((err) => {
          uni.showModal({
            content: err.message || '请求服务失败',
            showCancel: false
          })
        })
      },
      getDetail(id) {
        uni.showLoading({
          mask: true
        })
        db.collection(dbCollectionName).doc(id).field("publisher_id,receiver_id,receivers,applicants,order_status,create_time,update_time,meeting_location_name,meeting_location,meeting_time,gender_requirement,height_min,height_max,body_type,special_skills,welfare_tags,price_type,price_amount,order_type,start_off_time,tracking_started,tracking_start_time,actor_cancel_reason,arrive_time,finish_time,cancel_time,cancel_reason,cancel_by,people_needed,role_description,poster,remark,publisher_rating,receiver_rating").get().then((res) => {
          const data = res.result.data[0]
          if (data) {
            this.formData = data
          }
        }).catch((err) => {
          uni.showModal({
            content: err.message || '请求服务失败',
            showCancel: false
          })
        }).finally(() => {
          uni.hideLoading()
        })
      }
    }
  }
</script>
