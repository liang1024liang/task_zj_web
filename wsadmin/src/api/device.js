import request from '@/utils/request'

export const getaccountinfolist = (params) =>{
    return request({url:'/device/getdeviceinfolist',method:'post',data:params})
}
export const getaccountgrouplist = (params) =>{
    return request({url:'/device/getdevicegrouplist',method:'post',data:params})
}
export const doaccountgroup = (params) =>{
    return request({url:'/device/dodevicegroup',method:'post',data:params})
}

export const getwaport = (params) =>{
    return request({url:'/device/getdevicesinfo',method:'post',data:params})
}

export const doupgroup = (params) =>{
    return request({url:'/device/doupgroup',method:'post',data:params})
}

export const doupremark = (params) =>{
    return request({url:'/device/doupremark',method:'post',data:params})
}

export const sortgroup = (params) =>{
    return request({url:'/device/sortgroup',method:'post',data:params})
}