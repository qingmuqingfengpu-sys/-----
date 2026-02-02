<template>
  <view class="fix-top-window">
    <view class="uni-header">
      <uni-stat-breadcrumb class="uni-stat-breadcrumb-on-phone" />
      <view class="uni-group">
        <input class="uni-search" type="text" v-model="query" @confirm="search" placeholder="请输入搜索内容" />
        <button class="uni-button hide-on-phone" type="default" size="mini" @click="search">搜索</button>
        <button class="uni-button" type="primary" size="mini" @click="navigateTo('./add')">新增</button>
        <button class="uni-button" type="warn" size="mini" :disabled="!selectedIndexs.length" @click="delTable">批量删除</button>
        <!-- #ifdef H5 -->
        <download-excel class="hide-on-phone" :fields="exportExcel.fields" :data="exportExcelData" :type="exportExcel.type" :name="exportExcel.filename">
          <button class="uni-button" type="primary" size="mini">导出 Excel</button>
        </download-excel>
        <!-- #endif -->
      </view>
    </view>
    <view class="uni-container">
      <unicloud-db ref="udb" :collection="collectionList" field="publisher_id,receiver_id,receivers,applicants,order_status,create_time,update_time,meeting_location_name,meeting_location,meeting_time,gender_requirement,height_min,height_max,body_type,special_skills,welfare_tags,price_type,price_amount,order_type,start_off_time,tracking_started,tracking_start_time,actor_cancel_reason,arrive_time,finish_time,cancel_time,cancel_reason,cancel_by,people_needed,role_description,poster,remark,publisher_rating,receiver_rating" :where="where" page-data="replace"
        :orderby="orderby" :getcount="true" :page-size="options.pageSize" :page-current="options.pageCurrent"
        v-slot:default="{data,pagination,loading,error,options}" :options="options" loadtime="manual" @load="onqueryload">
        <uni-table ref="table" :loading="loading" :emptyText="error.message || '没有更多数据'" border stripe type="selection" @selection-change="selectionChange">
          <uni-tr>
            <uni-th align="center" filter-type="search" @filter-change="filterChange($event, 'publisher_id')" sortable @sort-change="sortChange($event, 'publisher_id')">发布者ID</uni-th>
            <uni-th align="center" filter-type="search" @filter-change="filterChange($event, 'receiver_id')" sortable @sort-change="sortChange($event, 'receiver_id')">接单者ID</uni-th>
            <uni-th align="center" filter-type="select" :filter-data="options.filterData.order_status_localdata" @filter-change="filterChange($event, 'order_status')">订单状态</uni-th>
            <uni-th align="center" filter-type="timestamp" @filter-change="filterChange($event, 'create_time')" sortable @sort-change="sortChange($event, 'create_time')">创建时间</uni-th>
            <uni-th align="center" filter-type="search" @filter-change="filterChange($event, 'meeting_location_name')" sortable @sort-change="sortChange($event, 'meeting_location_name')">集合地点</uni-th>
            <uni-th align="center" filter-type="timestamp" @filter-change="filterChange($event, 'meeting_time')" sortable @sort-change="sortChange($event, 'meeting_time')">集合时间</uni-th>
            <uni-th align="center" filter-type="select" :filter-data="options.filterData.gender_requirement_localdata" @filter-change="filterChange($event, 'gender_requirement')">性别要求</uni-th>
            <uni-th align="center" filter-type="select" :filter-data="options.filterData.price_type_localdata" @filter-change="filterChange($event, 'price_type')">计费方式</uni-th>
            <uni-th align="center" filter-type="range" @filter-change="filterChange($event, 'price_amount')" sortable @sort-change="sortChange($event, 'price_amount')">金额</uni-th>
            <uni-th align="center" filter-type="select" :filter-data="options.filterData.order_type_localdata" @filter-change="filterChange($event, 'order_type')">订单类型</uni-th>
            <uni-th align="center" filter-type="range" @filter-change="filterChange($event, 'people_needed')" sortable @sort-change="sortChange($event, 'people_needed')">需要人数</uni-th>
            <uni-th align="center">角色描述</uni-th>
            <uni-th align="center">操作</uni-th>
          </uni-tr>
          <uni-tr v-for="(item,index) in data" :key="index">
            <uni-td align="center">{{item.publisher_id}}</uni-td>
            <uni-td align="center">{{item.receiver_id}}</uni-td>
            <uni-td align="center">
              <uni-tag :text="options.order_status_valuetotext[item.order_status]" :type="getStatusType(item.order_status)" size="small"></uni-tag>
            </uni-td>
            <uni-td align="center">
              <uni-dateformat :threshold="[0, 0]" :date="item.create_time"></uni-dateformat>
            </uni-td>
            <uni-td align="center">{{item.meeting_location_name}}</uni-td>
            <uni-td align="center">
              <uni-dateformat :threshold="[0, 0]" :date="item.meeting_time"></uni-dateformat>
            </uni-td>
            <uni-td align="center">{{options.gender_requirement_valuetotext[item.gender_requirement]}}</uni-td>
            <uni-td align="center">{{options.price_type_valuetotext[item.price_type]}}</uni-td>
            <uni-td align="center">{{item.price_amount}}</uni-td>
            <uni-td align="center">{{options.order_type_valuetotext[item.order_type]}}</uni-td>
            <uni-td align="center">{{item.people_needed}}</uni-td>
            <uni-td align="center">{{item.role_description}}</uni-td>
            <uni-td align="center">
              <view class="uni-group">
                <button @click="navigateTo('./edit?id='+item._id, false)" class="uni-button" size="mini" type="primary">修改</button>
                <button @click="confirmDelete(item._id)" class="uni-button" size="mini" type="warn">删除</button>
              </view>
            </uni-td>
          </uni-tr>
        </uni-table>
        <view class="uni-pagination-box">
          <uni-pagination show-icon show-page-size :page-size="pagination.size" v-model="pagination.current" :total="pagination.count" @change="onPageChanged" @pageSizeChange="changeSize" />
        </view>
      </unicloud-db>
    </view>
    <!-- #ifndef H5 -->
    <fix-window />
    <!-- #endif -->
  </view>
</template>

<script>
  import { enumConverter, filterToWhere } from '../../js_sdk/validator/orders.js';

  const db = uniCloud.database()
  // 表查询配置
  const dbOrderBy = 'create_time desc' // 排序字段
  const dbSearchFields = ['publisher_id', 'receiver_id', 'meeting_location_name', 'role_description'] // 模糊搜索字段
  // 分页配置
  const pageSize = 20
  const pageCurrent = 1

  const orderByMapping = {
    "ascending": "asc",
    "descending": "desc"
  }

  export default {
    data() {
      return {
        collectionList: "orders",
        query: '',
        where: '',
        orderby: dbOrderBy,
        orderByFieldName: "",
        selectedIndexs: [],
        pageSizeIndex: 0,
        pageSizeOption: [20, 50, 100, 500],
        options: {
          pageSize,
          pageCurrent,
          filterData: {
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
          ...enumConverter
        },
        imageStyles: {
          width: 64,
          height: 64
        },
        exportExcel: {
          "filename": "orders.xls",
          "type": "xls",
          "fields": {
            "发布者ID": "publisher_id",
            "接单者ID": "receiver_id",
            "订单状态": "order_status",
            "创建时间": "create_time",
            "集合地点": "meeting_location_name",
            "集合时间": "meeting_time",
            "性别要求": "gender_requirement",
            "计费方式": "price_type",
            "金额": "price_amount",
            "订单类型": "order_type",
            "需要人数": "people_needed",
            "角色描述": "role_description"
          }
        },
        exportExcelData: []
      }
    },
    onLoad() {
      this._filter = {}
    },
    onReady() {
      this.$refs.udb.loadData()
    },
    methods: {
      getStatusType(status) {
        const typeMap = {
          0: 'warning',  // 待接单
          1: 'primary',  // 进行中
          2: 'warning',  // 待支付
          3: 'success',  // 已完成
          4: 'error'     // 已取消
        }
        return typeMap[status] || 'default'
      },
      onqueryload(data) {
        this.exportExcelData = data
      },
      changeSize(pageSize) {
        this.options.pageSize = pageSize
        this.options.pageCurrent = 1
        this.$nextTick(() => {
          this.loadData()
        })
      },
      getWhere() {
        const query = this.query.trim()
        if (!query) {
          return ''
        }
        const queryRe = new RegExp(query, 'i')
        return db.command.or(
          dbSearchFields.map(name => {
            return {
              [name]: queryRe
            }
          })
        )
      },
      search() {
        const newWhere = this.getWhere()
        this.where = newWhere
        this.$nextTick(() => {
          this.loadData()
        })
      },
      loadData(clear = true) {
        this.$refs.udb.loadData({
          clear
        })
      },
      onPageChanged(e) {
        this.selectedIndexs.length = 0
        this.$refs.table.clearSelection()
        this.$refs.udb.loadData({
          current: e.current
        })
      },
      navigateTo(url, clear) {
        uni.navigateTo({
          url,
          events: {
            refreshData: () => {
              this.loadData(clear)
            }
          }
        })
      },
      selectedItems() {
        var dataList = this.$refs.udb.dataList
        return this.selectedIndexs.map(i => dataList[i]._id)
      },
      delTable() {
        this.$refs.udb.remove(this.selectedItems(), {
          success:(res) => {
            this.$refs.table.clearSelection()
          }
        })
      },
      selectionChange(e) {
        this.selectedIndexs = e.detail.index
      },
      confirmDelete(id) {
        this.$refs.udb.remove(id, {
          success:(res) => {
            this.$refs.table.clearSelection()
          }
        })
      },
      sortChange(e, name) {
        this.orderByFieldName = name;
        if (e.order) {
          this.orderby = name + ' ' + orderByMapping[e.order]
        } else {
          this.orderby = ''
        }
        this.$refs.table.clearSelection()
        this.$nextTick(() => {
          this.$refs.udb.loadData()
        })
      },
      filterChange(e, name) {
        this._filter[name] = {
          type: e.filterType,
          value: e.filter
        }
        let newWhere = filterToWhere(this._filter, db.command)
        if (Object.keys(newWhere).length) {
          this.where = newWhere
        } else {
          this.where = ''
        }
        this.$nextTick(() => {
          this.$refs.udb.loadData()
        })
      }
    }
  }
</script>

<style>
</style>
