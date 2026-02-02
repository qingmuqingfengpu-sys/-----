// 表单校验规则由 schema2code 生成，不建议直接修改校验规则，而建议通过 schema2code 生成, 详情: https://uniapp.dcloud.net.cn/uniCloud/schema


const validator = {
  "publisher_id": {
    "rules": [
      {
        "required": true
      },
      {
        "format": "string"
      }
    ],
    "title": "发布者ID",
    "label": "发布者ID"
  },
  "receiver_id": {
    "rules": [
      {
        "format": "string"
      }
    ],
    "title": "接单者ID",
    "label": "接单者ID"
  },
  "receivers": {
    "rules": [
      {
        "format": "array"
      }
    ],
    "title": "接单者列表",
    "label": "接单者列表"
  },
  "applicants": {
    "rules": [
      {
        "format": "array"
      }
    ],
    "title": "申请者列表",
    "label": "申请者列表"
  },
  "order_status": {
    "rules": [
      {
        "required": true
      },
      {
        "format": "int"
      },
      {
        "range": [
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
        ]
      }
    ],
    "title": "订单状态",
    "defaultValue": 0,
    "label": "订单状态"
  },
  "create_time": {
    "rules": [
      {
        "format": "timestamp"
      }
    ],
    "title": "创建时间",
    "label": "创建时间"
  },
  "update_time": {
    "rules": [
      {
        "format": "timestamp"
      }
    ],
    "title": "更新时间",
    "label": "更新时间"
  },
  "meeting_location_name": {
    "rules": [
      {
        "required": true
      },
      {
        "format": "string"
      }
    ],
    "title": "集合地点名称",
    "label": "集合地点名称"
  },
  "meeting_location": {
    "rules": [
      {
        "format": "object"
      }
    ],
    "title": "集合地点坐标",
    "label": "集合地点坐标"
  },
  "meeting_time": {
    "rules": [
      {
        "required": true
      },
      {
        "format": "timestamp"
      }
    ],
    "title": "集合时间",
    "label": "集合时间"
  },
  "gender_requirement": {
    "rules": [
      {
        "format": "int"
      },
      {
        "range": [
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
        ]
      }
    ],
    "title": "性别要求",
    "defaultValue": 0,
    "label": "性别要求"
  },
  "height_min": {
    "rules": [
      {
        "format": "int"
      },
      {
        "minimum": 0,
        "maximum": 250
      }
    ],
    "title": "最低身高",
    "defaultValue": 0,
    "label": "最低身高"
  },
  "height_max": {
    "rules": [
      {
        "format": "int"
      },
      {
        "minimum": 0,
        "maximum": 250
      }
    ],
    "title": "最高身高",
    "defaultValue": 0,
    "label": "最高身高"
  },
  "body_type": {
    "rules": [
      {
        "format": "array"
      }
    ],
    "title": "体型要求",
    "label": "体型要求"
  },
  "special_skills": {
    "rules": [
      {
        "format": "array"
      }
    ],
    "title": "特长要求",
    "label": "特长要求"
  },
  "welfare_tags": {
    "rules": [
      {
        "format": "array"
      }
    ],
    "title": "福利标签",
    "label": "福利标签"
  },
  "price_type": {
    "rules": [
      {
        "format": "string"
      },
      {
        "range": [
          {
            "text": "按天",
            "value": "daily"
          },
          {
            "text": "按时",
            "value": "hourly"
          }
        ]
      }
    ],
    "title": "计费方式",
    "label": "计费方式"
  },
  "price_amount": {
    "rules": [
      {
        "format": "int"
      },
      {
        "minimum": 0
      }
    ],
    "title": "金额",
    "label": "金额"
  },
  "order_type": {
    "rules": [
      {
        "format": "string"
      },
      {
        "range": [
          {
            "text": "即时单",
            "value": "immediate"
          },
          {
            "text": "预约单",
            "value": "reservation"
          }
        ]
      }
    ],
    "title": "订单类型",
    "label": "订单类型"
  },
  "start_off_time": {
    "rules": [
      {
        "format": "timestamp"
      }
    ],
    "title": "出发时间",
    "label": "出发时间"
  },
  "tracking_started": {
    "rules": [
      {
        "format": "bool"
      }
    ],
    "title": "轨迹追踪开始",
    "defaultValue": false,
    "label": "轨迹追踪开始"
  },
  "tracking_start_time": {
    "rules": [
      {
        "format": "timestamp"
      }
    ],
    "title": "追踪开始时间",
    "label": "追踪开始时间"
  },
  "actor_cancel_reason": {
    "rules": [
      {
        "format": "string"
      }
    ],
    "title": "演员取消原因",
    "label": "演员取消原因"
  },
  "arrive_time": {
    "rules": [
      {
        "format": "timestamp"
      }
    ],
    "title": "到达时间",
    "label": "到达时间"
  },
  "finish_time": {
    "rules": [
      {
        "format": "timestamp"
      }
    ],
    "title": "完工时间",
    "label": "完工时间"
  },
  "cancel_time": {
    "rules": [
      {
        "format": "timestamp"
      }
    ],
    "title": "取消时间",
    "label": "取消时间"
  },
  "cancel_reason": {
    "rules": [
      {
        "format": "string"
      }
    ],
    "title": "取消原因",
    "label": "取消原因"
  },
  "cancel_by": {
    "rules": [
      {
        "format": "string"
      }
    ],
    "title": "取消操作人",
    "label": "取消操作人"
  },
  "people_needed": {
    "rules": [
      {
        "format": "int"
      },
      {
        "minimum": 1
      }
    ],
    "title": "需要人数",
    "defaultValue": 1,
    "label": "需要人数"
  },
  "role_description": {
    "rules": [
      {
        "format": "string"
      }
    ],
    "title": "角色描述",
    "label": "角色描述"
  },
  "poster": {
    "rules": [
      {
        "format": "array"
      }
    ],
    "title": "订单海报",
    "label": "订单海报"
  },
  "remark": {
    "rules": [
      {
        "format": "string"
      }
    ],
    "title": "备注",
    "label": "备注"
  },
  "publisher_rating": {
    "rules": [
      {
        "format": "object"
      }
    ],
    "title": "剧组评价",
    "label": "剧组评价"
  },
  "receiver_rating": {
    "rules": [
      {
        "format": "object"
      }
    ],
    "title": "演员评价",
    "label": "演员评价"
  }
}

const enumConverter = {
  "order_status_valuetotext": {
    "0": "待接单",
    "1": "进行中",
    "2": "待支付",
    "3": "已完成",
    "4": "已取消"
  },
  "gender_requirement_valuetotext": {
    "0": "不限",
    "1": "男",
    "2": "女"
  },
  "price_type_valuetotext": {
    "daily": "按天",
    "hourly": "按时"
  },
  "order_type_valuetotext": {
    "immediate": "即时单",
    "reservation": "预约单"
  }
}

function filterToWhere(filter, command) {
  let where = {}
  for (let field in filter) {
    let { type, value } = filter[field]
    switch (type) {
      case "search":
        if (typeof value === 'string' && value.length) {
          where[field] = new RegExp(value)
        }
        break;
      case "select":
        if (value.length) {
          let selectValue = []
          for (let s of value) {
            selectValue.push(command.eq(s))
          }
          where[field] = command.or(selectValue)
        }
        break;
      case "range":
        if (value.length) {
          let gt = value[0]
          let lt = value[1]
          where[field] = command.and([command.gte(gt), command.lte(lt)])
        }
        break;
      case "date":
        if (value.length) {
          let [s, e] = value
          let startDate = new Date(s)
          let endDate = new Date(e)
          where[field] = command.and([command.gte(startDate), command.lte(endDate)])
        }
        break;
      case "timestamp":
        if (value.length) {
          let [startDate, endDate] = value
          where[field] = command.and([command.gte(startDate), command.lte(endDate)])
        }
        break;
    }
  }
  return where
}

export { validator, enumConverter, filterToWhere }
