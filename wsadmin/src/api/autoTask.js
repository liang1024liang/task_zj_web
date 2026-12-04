import request from '@/utils/request'


export const getpullgrouptasklist = (params) => {
  return request({ url: '/autocreategroup/getautocreategrouptasklist',method: 'post',data: params })
}
export const groupsendmsg = (params) => {
  return request({ url: '/autocreategroup/groupsendmsg',method: 'post',data: params })
}

export const dobatchdelpullgrouptask = (params) => {
  return request({ url: '/autocreategroup/dobatchdelautocreategrouptask',method: 'post',data: params })
}

export const dobatchclosepullgrouptask = (params) => {
  return request({ url: '/autocreategroup/dobatchcloseautocreategrouptask',method: 'post',data: params })
}

export const dobatchstoppullgrouptask = (params) => {
  return request({ url: '/pullgroup/dobatchstoppullgrouptask',method: 'post',data: params })
}

/** * ws创建自动任务*/
export const getpullgroupinfolist = (params) => {
  return request({ url: '/autocreategroup/getautocreategroupinfolist',method: 'post',data: params })
}

// 获取配置
export const getautocreategroupconfig = (params) => {
  return request({ url: '/autocreategroup/getautocreategroupconfig',method: 'post',data: params })
}

// 设置配置
export const doautocreategroupconfig = (params) => {
  return request({ url: '/autocreategroup/doautocreategroupconfig',method: 'post',data: params })
}

