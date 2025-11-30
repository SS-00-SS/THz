import { OpticalComponent } from './types';

// Coordinates are based on a 800x600 SVG viewBox
export const OPTICAL_COMPONENTS: OpticalComponent[] = [
  {
    id: 'laser',
    name: '飞秒激光器 (Femtosecond Laser)',
    role: '光源',
    description: '产生极短脉冲（通常为 10-100 fs）的激光光源。由于海森堡不确定性原理，极短的时间脉冲意味着极宽的频谱覆盖。它是整个系统的核心能量来源。',
    x: 100,
    y: 100
  },
  {
    id: 'splitter',
    name: '分束器 (Beam Splitter)',
    role: '光路分配',
    description: '将激光束分为两路：一路作为“泵浦光”(Pump)用于产生太赫兹波，另一路作为“探测光”(Probe)用于在探测晶体中采样太赫兹电场。',
    x: 250,
    y: 100
  },
  {
    id: 'delay-line',
    name: '光学延迟线 (Delay Line)',
    role: '时间调制',
    description: '安装在精密移动平台上的反射镜组。通过改变泵浦光或探测光的光程差，实现对太赫兹脉冲在不同时刻的采样，从而获得完整的时域波形。',
    x: 250,
    y: 250
  },
  {
    id: 'emitter',
    name: '太赫兹发射源 (THz Emitter)',
    role: '频率转换',
    description: '通常是光电导天线 (PCA) 或非线性晶体 (如 ZnTe)。当飞秒激光照射时，产生瞬态光电流或非线性极化，辐射出太赫兹脉冲。',
    x: 400,
    y: 250
  },
  {
    id: 'sample',
    name: '样品 (Sample)',
    role: '待测物',
    description: '太赫兹波穿透样品时，会携带样品的复折射率信息（吸收系数和折射率）。TDS 技术既能测量振幅也能测量相位。',
    x: 550,
    y: 250
  },
  {
    id: 'combiner',
    name: '合束/探测晶体 (Detector Crystal)',
    role: '电光采样',
    description: '探测光和携带样品信息的太赫兹光在此汇合。太赫兹电场通过波克尔斯效应(Pockels Effect)改变晶体的双折射特性，进而改变探测光的偏振态。',
    x: 700,
    y: 250 // Positioned relative to sample flow
  },
  {
    id: 'detector-photodiode',
    name: '光电探测器 (Photodiodes)',
    role: '信号转换',
    description: '通常是一对差分光电二极管，用于检测探测光偏振态的微小变化，将其转换为电信号。',
    x: 700,
    y: 400
  },
  {
    id: 'lock-in',
    name: '锁相放大器 (Lock-in Amplifier)',
    role: '信号提取',
    description: '与斩波器配合使用，从极高噪声背景中提取微弱的太赫兹信号，显著提高信噪比。',
    x: 550,
    y: 400
  },
  {
    id: 'pc',
    name: '数据采集与处理 (PC)',
    role: '控制与显示',
    description: '控制延迟线的移动，记录锁相放大器的输出，利用傅里叶变换将时域信号转换为频域光谱。',
    x: 400,
    y: 400
  }
];