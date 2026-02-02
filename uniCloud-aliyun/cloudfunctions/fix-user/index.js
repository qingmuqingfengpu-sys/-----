'use strict';

const db = uniCloud.database()

exports.main = async (event, context) => {
  // 更新 tinghua 用户，添加 password_secret_version 字段
  const result = await db.collection('uni-id-users').doc('tinghua_admin_id').update({
    password_secret_version: 0
  })

  return {
    code: 0,
    message: '更新成功',
    result
  }
}
