<template>
  <div class="common-main">
    <div class="common-continer">
        <h2 class="common-header">whatsApp 配置中心</h2>
        <el-form size="small" :model="cnfForm" label-position="top" :rules="rules" ref="cnfForm" label-width="260px" class="demo-cnfForm">
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="单进程服务端支持最大账号数" prop="max_sessions">
                        <el-input clearable v-model="cnfForm.max_sessions"></el-input>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="单账号支持的最大并发执行数" prop="max_concurrent_commands">
                        <el-input v-model="cnfForm.max_concurrent_commands"></el-input>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="收到消息解不开的时候 是否要求对方重发" prop="is_retr">
                        <el-radio-group v-model="cnfForm.is_retr">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="发送出去的消息对方解不开 服务端是否补发" prop="retry_resend">
                        <el-radio-group v-model="cnfForm.retry_resend">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="等待ws服务器ack" prop="ack_timeout_seconds">
                        <el-input v-model="cnfForm.ack_timeout_seconds"></el-input>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="最大重发次数 如果ack_resend_seconds=0 则不生效" prop="ack_resend_seconds">
                        <el-input v-model="cnfForm.ack_resend_seconds"></el-input>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="如果ack超时多少秒补发 0等于关闭" prop="ack_resend_max">
                        <el-input v-model="cnfForm.ack_resend_max"></el-input>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="收到 463 后暂停该号一切新发送 0等于关" prop="reachout_cooldown_seconds">
                        <el-input v-model="cnfForm.reachout_cooldown_seconds"></el-input>
                    </el-form-item>
                </el-col>
            </el-row>
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="代理连接失败多少次报net_error" prop="net_error_threshold">
                        <el-input v-model="cnfForm.net_error_threshold"></el-input>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="登录后作为主设备发布 nctSalt，这是风控相关 首次联系陌生号才有用 谨慎打开" prop="author_nct_salt_on_connect">
                        <el-radio-group v-model="cnfForm.author_nct_salt_on_connect">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="是否登录后主动查询账号463" prop="login_reachout_check">
                        <el-radio-group v-model="cnfForm.login_reachout_check">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="首次联系陌生号时,首条只发主设备 这个参数只针对慢打" prop="first_contact_primary_only">
                        <el-radio-group v-model="cnfForm.first_contact_primary_only">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>
            
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="所有发送都只发主设备,这个参数包含慢打和快打" prop="send_primary_device_only">
                        <el-radio-group v-model="cnfForm.send_primary_device_only">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="发送走手机号,false走lid 快打不支持" prop="prefer_pn_addressing">
                        <el-radio-group v-model="cnfForm.prefer_pn_addressing">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="并发快打是否在对方解不开消息的时候重发" prop="strict_batch_retry_resend">
                        <el-radio-group v-model="cnfForm.strict_batch_retry_resend">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="发送后是否异步签信任令牌" prop="issue_privacy_token">
                        <el-radio-group v-model="cnfForm.issue_privacy_token">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="单账号同时给多少个联系人并发,默认是1 这个开关很关键不要随意修改" prop="batch_send_concurrency">
                        <el-input v-model="cnfForm.batch_send_concurrency"></el-input>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="每条消息间隔多少毫秒,用于控制快打每条消息频率" prop="batch_ack_sleep_ms">
                        <el-input v-model="cnfForm.batch_ack_sleep_ms"></el-input>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="快打过程中遇见顶号是否尝试重连" prop="batch_conflict_oneshot">
                        <el-radio-group v-model="cnfForm.batch_conflict_oneshot">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="批量期间收到 463 后是否继续打完剩余号码 默认本批一来 463 就停,未发号全失败" prop="batch_continue_on_463">
                        <el-radio-group v-model="cnfForm.batch_continue_on_463">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="false=自己的并发逻辑,true等于老李的逻辑" prop="batch_message_post">
                        <el-radio-group v-model="cnfForm.batch_message_post">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="用于缓存图片数据结构" prop="cache_media_upload">
                        <el-radio-group v-model="cnfForm.cache_media_upload">
                            <el-radio :label="true">是</el-radio>
                            <el-radio :label="false">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="20">
                <el-col :span="24">
                    <el-form-item style="display: flex;align-items: center;justify-content: center;">
                        <el-button type="primary" @click="submitForm('cnfForm')">立即保存</el-button>
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
    </div>
  </div>
</template>

<script>
import { successTips } from "@/utils/index"
import { getsendmsgtaskconfig,setsendmsgtaskconfig } from "@/api/permission"
  export default {
    data() {
      return {
        cnfForm: {
            max_sessions: 10000,
            max_concurrent_commands: 16,
            is_retr: false,
            retry_resend: true,
            ack_timeout_seconds: 180,
            ack_resend_seconds: 0,
            ack_resend_max: 3,
            reachout_cooldown_seconds: 0,
            net_error_threshold: 3,
            author_nct_salt_on_connect: false,
            login_reachout_check: true,
            first_contact_primary_only: true,
            send_primary_device_only: true,
            prefer_pn_addressing: true,
            strict_batch_retry_resend: true,
            issue_privacy_token: false,
            batch_send_concurrency: 1,
            batch_ack_sleep_ms: 0,
            batch_conflict_oneshot: false,
            batch_continue_on_463: false,
            batch_message_post: false,
            cache_media_upload: true
        },
        rules: {
            max_sessions: [{ required: true, message: '请输入值', trigger: 'blur' }],
            max_concurrent_commands: [{ required: true, message: '请输入值', trigger: 'blur' }],
            is_retr: [{ required: true, message: '请选择', trigger: 'change' }],
            retry_resend: [{ required: true, message: '请选择', trigger: 'change' }],
            ack_timeout_seconds: [{ required: true, message: '请输入值', trigger: 'blur' }],
            ack_resend_seconds: [{ required: true, message: '请输入值', trigger: 'blur' }],
            ack_resend_max: [{ required: true, message: '请输入值', trigger: 'blur' }],
            reachout_cooldown_seconds: [{ required: true, message: '请输入值', trigger: 'blur' }],
            net_error_threshold: [{ required: true, message: '请输入值', trigger: 'blur' }],
            author_nct_salt_on_connect: [{ required: true, message: '请选择', trigger: 'change' }],
            login_reachout_check: [{ required: true, message: '请选择', trigger: 'change' }],
            first_contact_primary_only: [{ required: true, message: '请选择', trigger: 'change' }],
            send_primary_device_only: [{ required: true, message: '请选择', trigger: 'change' }],
            prefer_pn_addressing: [{ required: true, message: '请选择', trigger: 'change' }],
            strict_batch_retry_resend: [{ required: true, message: '请选择', trigger: 'change' }],
            issue_privacy_token: [{ required: true, message: '请选择', trigger: 'change' }],
            batch_send_concurrency: [{ required: true, message: '请输入值', trigger: 'blur' }],
            batch_ack_sleep_ms: [{ required: true, message: '请输入值', trigger: 'blur' }],
            batch_conflict_oneshot: [{ required: true, message: '请选择', trigger: 'change' }],
            batch_continue_on_463: [{ required: true, message: '请选择', trigger: 'change' }],
            batch_message_post: [{ required: true, message: '请选择', trigger: 'change' }],
            cache_media_upload: [{ required: true, message: '请选择', trigger: 'change' }]
        }
      };
    },
    created(){
        this.InitConfig()
    },
    methods: {
        async InitConfig(){
           let res = await getsendmsgtaskconfig();
           this.cnfForm = {...res.data}
        },
      submitForm(formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            setsendmsgtaskconfig(this.cnfForm).then(res =>{
              	this.InitConfig()
                successTips(this)
              })
          } else {
            console.log('error submit!!');
            return false;
          }
        });
      },
      resetForm(formName) {
        this.$refs[formName].resetFields();
      }
    }
  }
</script>

<style lang="scss" scoped>
    .common-main{
        width: 100%;
        justify-content: center;
        .common-header{
            width: 100%;
            display: flex;
            margin-bottom: 20px;
            justify-content: center;
        }
        .common-continer{
            width: 100%;
            padding: 0 15%;
            box-sizing: border-box;
        }
    }
    
    ::v-deep .el-form--label-top .el-form-item__label{
        padding-bottom: 0;
    }
</style>