// Written by scripts/photos.mjs: run `npm run photos` instead of editing this file.
// Each photo's sizes in public/img, narrowest first, and for hero photos a tiny copy to show blurred while it loads.

export type Photo = { width: number; height: number; blur?: string; srcs: [number, string][] };

export const heroAbout: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRuwAAABXRUJQVlA4IOAAAADQBACdASoYAA4APrVInkmnJCKhMAgA4BaJQBdkDgQTYquot6YeFATsuycrpzLUAAD5eQlibg3H2Y+52mSI3u8rPL3lY/aCPdD5xkaPMF3hx/5aeakj2s1rWbnBzp3NMxt4DdsOILHGVMXsO42cOf9A9AKkfbNE77feEYxRCCOzDrUWhZcfSFQWzemWj/ADasTcCxLuSPLOcbz2y6u2H76Kt/jbuEtmSPozDI7NgKnCqafLfBuxmsRrc5RF/Ysfgt60+6Sae71fmi8Q1z95O3Y7o2cj07Wzh1P5ONLOWQAAAA==',
  srcs: [
    [640, '/img/hero-about-640.9e6c1b3444.webp'],
    [960, '/img/hero-about-960.64f8cc72ff.webp'],
    [1280, '/img/hero-about-1280.97bbbeeb72.webp'],
    [1920, '/img/hero-about-1920.f75997e8ed.webp'],
    [2560, '/img/hero-about-2560.ff47f4e00a.webp'],
    [2880, '/img/hero-about-2880.5eac3aca2d.webp'],
  ],
};

export const heroAiSuite: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRr4AAABXRUJQVlA4ILIAAABQBACdASoYAA4APrVInkmnJCKhMAgA4BaJYwC2yYw6rTbV4fMkgyHj44tYAP6/wWXRQHTtyfaAbtUwpWiLRnSp8gEtGJtU04xSAJ12KWacduE4CIXpNySo9YVs/2CPwj8MQEroEccE30EDAz+c/sJRLt7YvlrDOObx9LM9+3HHs9DYra3uRSeZqaHesmmWoMZF0wNcAyThyyaN+oYdJYiO/NMYneEjiJicBhtoxl8QIEAA',
  srcs: [
    [640, '/img/hero-ai-suite-640.e2200a20ac.webp'],
    [960, '/img/hero-ai-suite-960.d234123fd3.webp'],
    [1280, '/img/hero-ai-suite-1280.9c405cfb6e.webp'],
    [1920, '/img/hero-ai-suite-1920.cb106f50a6.webp'],
    [2560, '/img/hero-ai-suite-2560.bf3d2a60f2.webp'],
    [2880, '/img/hero-ai-suite-2880.9d2d269698.webp'],
  ],
};

export const heroArticleDashboard: Photo = {
  width: 2880,
  height: 1519,
  blur: 'data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAACQBACdASoYAA0APrVInkmnJCKhMAgA4BaJZQC7AYxE3HKvSjm5EAy9YkoV1QAA/sJJyQVTFKmFWxcy4i0NmIOMNK3G15B+UYWCL5O2iXSMtOZkKZKXeLQ2VYSywoeIYBJInxdxaLojvHcYyutiNYoG/9Ym7WVphfisE6OXg5YwElBNUQTsnpxKOEXa+WQZuhJsPq9esi8POVzjAG6gELVq7BNqlrit4mLhEEhQ44oAAA==',
  srcs: [
    [640, '/img/hero-article-dashboard-640.858e8b6dcb.webp'],
    [960, '/img/hero-article-dashboard-960.e08fd03079.webp'],
    [1280, '/img/hero-article-dashboard-1280.6fec767951.webp'],
    [1920, '/img/hero-article-dashboard-1920.7a4b818ccb.webp'],
    [2560, '/img/hero-article-dashboard-2560.df7650364e.webp'],
    [2880, '/img/hero-article-dashboard-2880.be206e6ebb.webp'],
  ],
};

export const heroArticleZeroTrust: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRtwAAABXRUJQVlA4INAAAABQBACdASoYAA4APrVInkmnJCKhMAgA4BaJZQCsAYt8tkypcm9tf5zp4WrgAP7xPV4KH4jTTWfiUMM4+Fbvg8zzOmH1SS25iRrmMzbUgF35/v2WAPMubojlBAmSsl4aCcBoyM6zFC1CN2moTL6lvNVhJ1VYfaqggWLWwA5bcS6nMOPdPyBP16m5c/brD4ytUv9/LtPH/IOqFBpv//OruLglEdpO1RyHCqE0lcIQbZKDirdg5v2wkP3vVLr9ZL4b7857NSxSjjQqWa7yOmbT8AAA',
  srcs: [
    [640, '/img/hero-article-zero-trust-640.bb06f08c0e.webp'],
    [960, '/img/hero-article-zero-trust-960.e781a51c0a.webp'],
    [1280, '/img/hero-article-zero-trust-1280.0534eeb871.webp'],
    [1920, '/img/hero-article-zero-trust-1920.ae4d7ce2bc.webp'],
    [2560, '/img/hero-article-zero-trust-2560.adae0bb730.webp'],
    [2880, '/img/hero-article-zero-trust-2880.e6182a2fe6.webp'],
  ],
};

export const heroCareers: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRsoAAABXRUJQVlA4IL4AAACwBACdASoYAA4APrVInkmnJCKhMAgA4BaJYwC7AYyA1T9mMrkPvTcr7dctbtIAAP493CjG/650oQ7Z7argz0ZbB2FL9eDozNYOIJXUhi1vuW9hn/37HtXE+Shu4Y3UwYMkfvLkixI2D1cJynMjulNitgcI337uCnnsyyAmqWVdj8y2PU5givF20v303IzssgRSOGN4cR9rRz/3/5Ly9K2HrDSUpFRKQPuDcak1eKnJ3G/pL+pVE02nntmbWkgA',
  srcs: [
    [640, '/img/hero-careers-640.9019e5ecb0.webp'],
    [960, '/img/hero-careers-960.caede924f0.webp'],
    [1280, '/img/hero-careers-1280.1b8e13cba2.webp'],
    [1920, '/img/hero-careers-1920.4613afaab5.webp'],
    [2560, '/img/hero-careers-2560.b33d755b98.webp'],
    [2880, '/img/hero-careers-2880.c80adc036d.webp'],
  ],
};

export const heroCaseFinops: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRtAAAABXRUJQVlA4IMQAAABwBACdASoYAA4APrVInkmnJCKhMAgA4BaJYgCdEf/i2CVAOXOVcf4xh01RIAD+6D4nKIkh/jcoSIfEgKFFxK5oxWwu8BXdoHTwOSZl5GHlKLF363MxhR/jAhBoBJSEmB+2+i0TsvKGCmmaNFPyD4lCv7uMh6Rz2wj/tkE17fuNi2nmpAG4B1P4nk+//jNO/lgLaCf/R1LvfQecmcafPsFjVeG3Ymq17gkRM9YRRgvWZONpQURm78u3gWkLr0L6RpvRwAAA',
  srcs: [
    [640, '/img/hero-case-finops-640.6ecb2548f6.webp'],
    [960, '/img/hero-case-finops-960.fb406ff7c2.webp'],
    [1280, '/img/hero-case-finops-1280.65676a17ed.webp'],
    [1920, '/img/hero-case-finops-1920.700c264f78.webp'],
    [2560, '/img/hero-case-finops-2560.aa8ff430a2.webp'],
    [2880, '/img/hero-case-finops-2880.3cbef343ab.webp'],
  ],
};

export const heroCaseGovernance: Photo = {
  width: 2880,
  height: 1519,
  blur: 'data:image/webp;base64,UklGRr4AAABXRUJQVlA4ILIAAAAQBACdASoYAA0APrVInkmnJCKhMAgA4BaJYwDG9YvMo/NhuYbJf1jwJADieYndgkW8k5lhzr9C+EfbIzRPa1XhrOdPi0lBtA/vdau2jaOsPo49BVKNi6W9v5xD/DkDv2s252dtifukSSSMdp+U+NuYm5lrkjSej4OrMeqpYIqMUb4KLVEfuLPxyzffSJ3FEe3c0s/4TOmDuBgLjchJ7wEQeZ4YN0qTNf44pjLnTqWGoAAA',
  srcs: [
    [640, '/img/hero-case-governance-640.4eee4c8261.webp'],
    [960, '/img/hero-case-governance-960.025bf28385.webp'],
    [1280, '/img/hero-case-governance-1280.1029510483.webp'],
    [1920, '/img/hero-case-governance-1920.65642e53c2.webp'],
    [2560, '/img/hero-case-governance-2560.5f5f1645b9.webp'],
    [2880, '/img/hero-case-governance-2880.0c39c0951a.webp'],
  ],
};

export const heroCaseSoc: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRroAAABXRUJQVlA4IK4AAACQBACdASoYAA4APrVInkmnJCKhMAgA4BaJZQDE2Yxi33okHcox6y1yPWFWg8AA/vYJ5XU9hboOPy1gS/MtHTIM/BTLRp7EsVwt3kVFeBxii/XNw/vdpCmp9Qy5aS46MmYzHuTM9SBfun0ywzjvTG7/Esk3sa0ik0d9DWj+vJ2QuZ4EhUwl6F74vLrWvjSmhgjkFPXIKOo9RaQnTB28XU5foxnwY0rDkFWMBwNnAAA=',
  srcs: [
    [640, '/img/hero-case-soc-640.7a7765a97a.webp'],
    [960, '/img/hero-case-soc-960.964ff159e2.webp'],
    [1280, '/img/hero-case-soc-1280.4949b1e58f.webp'],
    [1920, '/img/hero-case-soc-1920.18cdc6f24f.webp'],
    [2560, '/img/hero-case-soc-2560.d4ed202fbb.webp'],
    [2880, '/img/hero-case-soc-2880.92855648d9.webp'],
  ],
};

export const heroCaseStudies: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRsQAAABXRUJQVlA4ILgAAABwBACdASoYAA4APrVInkmnJCKhMAgA4BaJQBdmUABLY1mmEhB+z1JmtRuHAAD++Rg/emXIhZVPd3RVHMWHcdaI5td1UVpz8ZdHKkzPvLOgg1ehUk7SjmraqF9NZ/iKgtoPmHAjkPe1lS9xz/xHqq0XS6Fh/MYN+xoi1hVbBnuqgPfiTvHXAuSGgHnN/tKMD1v5d277Sdub2p3oEc/RaaJeb34pSSFTXK9+6Tqmmcmw3hxSBWNcAAAA',
  srcs: [
    [640, '/img/hero-case-studies-640.1a6d774510.webp'],
    [960, '/img/hero-case-studies-960.dfac149f2a.webp'],
    [1280, '/img/hero-case-studies-1280.2546b4fcdd.webp'],
    [1920, '/img/hero-case-studies-1920.eeb80285a1.webp'],
    [2560, '/img/hero-case-studies-2560.ff0b0ec498.webp'],
    [2880, '/img/hero-case-studies-2880.bea8fec861.webp'],
  ],
};

export const heroClientele: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRqwAAABXRUJQVlA4IKAAAACQBACdASoYAA4APrVQoUqnJSMhsAgA4BaJYwC258AgrReehoMHTUczc1Ab9wAA/vbn/M1zY7ld8Gs3Xb6xtDWXDALxICDt1FsjBLczFx3BEebbUyaQoT/ZYTbtc+qn8GWEtC+No8kbKQM+G6syo7RdQ6hEOBv/sd8+uwM20UDMgNTvLrc6Fz4B0DQoBAmbaMgxRdzyyrIpDUnkYCjCkAAA',
  srcs: [
    [640, '/img/hero-clientele-640.52ad9ba7a7.webp'],
    [960, '/img/hero-clientele-960.89b683c145.webp'],
    [1280, '/img/hero-clientele-1280.3aa4db7344.webp'],
    [1920, '/img/hero-clientele-1920.51b38ae79e.webp'],
    [2560, '/img/hero-clientele-2560.b1adb27f03.webp'],
    [2880, '/img/hero-clientele-2880.cb6a81f041.webp'],
  ],
};

export const heroContactCall: Photo = {
  width: 2880,
  height: 1920,
  blur: 'data:image/webp;base64,UklGRtQAAABXRUJQVlA4IMgAAAAwBACdASoYABAAPrVInkmnJCKhMAgA4BaJZACdG1bDyGouScmB7tfckwAA4f8rA7JzIdjp+9moQx9+qcR113wN+OcMBwKh9+Jq3JWBEk2kNN88ga1Nn156SlfR3Mlvn8WcDrwl/TcgKVYmRSzpBMV8zwk6OHb1Ff+0sNcVCp5rXSymd5ffMNn4V3hXIIJNTxyfzgmEnwmv4p0OUWs6N47W8Sv16s04LPN05HjhmUZKsY8U/2glla4m5tcxI7SnBtJS+Ap6ymIAAA==',
  srcs: [
    [640, '/img/hero-contact-call-640.a71a1d17d5.webp'],
    [960, '/img/hero-contact-call-960.a486b32faa.webp'],
    [1280, '/img/hero-contact-call-1280.d4b801468f.webp'],
    [1920, '/img/hero-contact-call-1920.c3edcba9c4.webp'],
    [2560, '/img/hero-contact-call-2560.9f1b10937f.webp'],
    [2880, '/img/hero-contact-call-2880.6028c053c1.webp'],
  ],
};

export const heroInsights: Photo = {
  width: 2560,
  height: 2206,
  blur: 'data:image/webp;base64,UklGRhQBAABXRUJQVlA4IAgBAABwBQCdASoYABUAPrVSo00nJKMiKAgA4BaJQBdiP/xvSOBMoWw6vDlkO0obUbT76VEJXJzAAP5lfLR8zofFUNqxFThcmXHbONMLWUA4BPHApw5LVcAX8u0egn2JMTOOc0/MHH8DfadbI+BuPCOaLyyK7hQ5xM9J2Q8BPyqqQZxC+xOC18R/922t+V9brJzcy8KKNbX/LcUS3BtZVesfdv/Fd1oYzpcF8faRJRzYgKd+KFyGViT1J6cOXtJg1UXp4IbEvtdgJkimV1Tm6bKX48xlRYL+9r6w1/9b/2IXqCqaqCSZfkBu6M+WOzSIlCAs7a9Ac02wz9TCccd0dGVnO5BwtlsANi1gAAA=',
  srcs: [
    [640, '/img/hero-insights-640.77b680b874.webp'],
    [960, '/img/hero-insights-960.bb32dbf2d5.webp'],
    [1280, '/img/hero-insights-1280.6b2a76c5cf.webp'],
    [1920, '/img/hero-insights-1920.c156c4225a.webp'],
    [2560, '/img/hero-insights-2560.2dd3becb53.webp'],
  ],
};

export const heroIntelligenceCity: Photo = {
  width: 2880,
  height: 1920,
  blur: 'data:image/webp;base64,UklGRroAAABXRUJQVlA4IK4AAACwAwCdASoYABAAAoBCJQBAALsC2Beq9mS1ReD8h7Rq57H8H70XAAD++6gj7L1P+XYCdNTJODpKD7PaNet1N1WaBxZyo0nx1kLnQHoGs7/j+PfKF3b5VekUETzVSm7/t2osmLVI/Ib0HmBeLtzdjCkkhfyck7r/Y3n7LNKySn97fbZi+RwwdNDqQyMe0VCjj9srKGjUmEGgY45VSDsJPh1bzMG/CQu8zGJziDZjUAA=',
  srcs: [
    [640, '/img/hero-intelligence-city-640.63b78337f9.webp'],
    [960, '/img/hero-intelligence-city-960.48230f6bdb.webp'],
    [1280, '/img/hero-intelligence-city-1280.b8a17f7109.webp'],
    [1920, '/img/hero-intelligence-city-1920.c5e49175ca.webp'],
    [2560, '/img/hero-intelligence-city-2560.d2a0b011ec.webp'],
    [2880, '/img/hero-intelligence-city-2880.f4c3530620.webp'],
  ],
};

export const heroOemPartners: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRtoAAABXRUJQVlA4IM4AAACwBACdASoYAA4APrVInkmnJCKhMAgA4BaJZQC2zPIqj/Uz5JmkVsHOy1lM/7/wAP6ZoYerfq8RlriXbKL4eLVcf4c9csdk+zGgByj1VqixCDALidJ8uhLeJ8+hBeeAZEPhe+Z7GeifmKDqU4tKbMgYMMRkPVIU5ixtDiNvI2T8BrrwWiftvev+lRCOkeyxdk+vWPHmPiivqXqm/cvbv36GKunzRryypBaI+xf/rjvy+GfoIecOWs2J1U/Bn5SBN8Dh8lVQZUKzuu9uGGAAAA==',
  srcs: [
    [640, '/img/hero-oem-partners-640.194ade1c4c.webp'],
    [960, '/img/hero-oem-partners-960.4b82919969.webp'],
    [1280, '/img/hero-oem-partners-1280.af0b72e76b.webp'],
    [1920, '/img/hero-oem-partners-1920.51959bf95a.webp'],
    [2560, '/img/hero-oem-partners-2560.d96b27c05e.webp'],
    [2880, '/img/hero-oem-partners-2880.839ed9168b.webp'],
  ],
};

export const heroPrivacy: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRqoAAABXRUJQVlA4IJ4AAABQBACdASoYAA4APrVKnkmnJCKhMAgA4BaJZwC7ACHpW7wmiWvl8HnAB7EAAP6yOOk0d9Mtjj2iQ4dbFk1/foEhx79mqRwITIovIwrfSt+5/TVa9m5ND3wZWt21b7CuX1abGMYrNuJIYLBRpx9gXtdFdXTNRKqu1Ns/uf+BTu6SOqwR9iaYmur/rD6voHlr2fK615kgojzi2HFWLwcAAA==',
  srcs: [
    [640, '/img/hero-privacy-640.3e163cffcc.webp'],
    [960, '/img/hero-privacy-960.792e23b631.webp'],
    [1280, '/img/hero-privacy-1280.c236eea6fb.webp'],
    [1920, '/img/hero-privacy-1920.161a8ad113.webp'],
    [2560, '/img/hero-privacy-2560.bde0c54de5.webp'],
    [2880, '/img/hero-privacy-2880.f2bb7a75a3.webp'],
  ],
};

export const heroRoleSales: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRsYAAABXRUJQVlA4ILoAAACQBACdASoYAA4APrVInkmnJCKhMAgA4BaJZQC06ywTnAizxKMLMM7IX/ONQQAA37DaisUzd8PLud0L62/qlim5swDx+LrZ0NqDiHzhKTA8uFC++9CMfLNsOjGSam4CxUPofiqkDO+y2un1jO8wqxWOolklTqbEMly/chhBJ8Nb02pMnopiE35JP87oLbcj3pMZjp6MKhZTvWkhMefTO+yG9QzlPv6BskxoYAV0Mk7kN2FE8gGk7mlQAAA=',
  srcs: [
    [640, '/img/hero-role-sales-640.84216ad6f0.webp'],
    [960, '/img/hero-role-sales-960.1308afdfe5.webp'],
    [1280, '/img/hero-role-sales-1280.bf014d8e74.webp'],
    [1920, '/img/hero-role-sales-1920.ac40705b4d.webp'],
    [2560, '/img/hero-role-sales-2560.ba4e44aef9.webp'],
    [2880, '/img/hero-role-sales-2880.23894eba3e.webp'],
  ],
};

export const heroServices: Photo = {
  width: 2880,
  height: 1620,
  blur: 'data:image/webp;base64,UklGRtAAAABXRUJQVlA4IMQAAABwBACdASoYAA4APrVInkmnJCKhMAgA4BaJQBOgtQI+wTikKOkpeAgTCMF9QAD1nZUGEQQF5XvbeIPv39BojTbqYWsGlbryPNX+DB4gHeXvSIENHnuUJca3n+jiISehQca4eYu8oueDzOPKxNPqCLuXLRaTuriYohnWlj6Xb1vcwje5QEvcN2R68gWxwlJdDH/XYGCf9dQB/F4SpcIdYLLHtly9FJKFqjGKMkQe3sdR+TC6KODtmFdhKNaA5stA6aQ86dAA',
  srcs: [
    [640, '/img/hero-services-640.0fefa9a519.webp'],
    [960, '/img/hero-services-960.e51f56778e.webp'],
    [1280, '/img/hero-services-1280.4cfc3988ec.webp'],
    [1920, '/img/hero-services-1920.bb79e91247.webp'],
    [2560, '/img/hero-services-2560.716559d6a2.webp'],
    [2880, '/img/hero-services-2880.39b1a5d1a5.webp'],
  ],
};

export const serviceAnalytics: Photo = {
  width: 2000,
  height: 1120,
  srcs: [
    [480, '/img/service-analytics-480.082bcc06c9.webp'],
    [720, '/img/service-analytics-720.be2aacf9ca.webp'],
    [960, '/img/service-analytics-960.6ae3c643ea.webp'],
    [1280, '/img/service-analytics-1280.7cbc17a230.webp'],
    [1640, '/img/service-analytics-1640.4941ed930b.webp'],
    [2000, '/img/service-analytics-2000.e294ae99d3.webp'],
  ],
};

export const serviceCloud: Photo = {
  width: 1375,
  height: 1467,
  srcs: [
    [480, '/img/service-cloud-480.bd117a4559.webp'],
    [720, '/img/service-cloud-720.8c6c3334e3.webp'],
    [960, '/img/service-cloud-960.880939ff90.webp'],
    [1280, '/img/service-cloud-1280.3db3b33e81.webp'],
    [1375, '/img/service-cloud-1375.6cff5cc693.webp'],
  ],
};

export const serviceColleagues: Photo = {
  width: 2000,
  height: 1125,
  srcs: [
    [480, '/img/service-colleagues-480.4cacfcc07d.webp'],
    [720, '/img/service-colleagues-720.8539f48a14.webp'],
    [960, '/img/service-colleagues-960.67967cd896.webp'],
    [1280, '/img/service-colleagues-1280.a0be3605f8.webp'],
    [1640, '/img/service-colleagues-1640.91a3deb6a4.webp'],
    [2000, '/img/service-colleagues-2000.92fe9bb342.webp'],
  ],
};

export const serviceData: Photo = {
  width: 2000,
  height: 1125,
  srcs: [
    [480, '/img/service-data-480.52efa3c46e.webp'],
    [720, '/img/service-data-720.ac4e189572.webp'],
    [960, '/img/service-data-960.3cf8e97804.webp'],
    [1280, '/img/service-data-1280.a9b19d4e7a.webp'],
    [1640, '/img/service-data-1640.cc8227bf9a.webp'],
    [2000, '/img/service-data-2000.c701f21365.webp'],
  ],
};

export const serviceEngineers: Photo = {
  width: 2000,
  height: 1333,
  srcs: [
    [480, '/img/service-engineers-480.ca670b30b2.webp'],
    [720, '/img/service-engineers-720.757b2f2486.webp'],
    [960, '/img/service-engineers-960.0745e77a41.webp'],
    [1280, '/img/service-engineers-1280.22c404b5db.webp'],
    [1640, '/img/service-engineers-1640.662fb061bf.webp'],
    [2000, '/img/service-engineers-2000.e114e32b8c.webp'],
  ],
};

export const serviceManaged: Photo = {
  width: 2000,
  height: 1334,
  srcs: [
    [480, '/img/service-managed-480.ace3a44f2b.webp'],
    [720, '/img/service-managed-720.7ea8c58480.webp'],
    [960, '/img/service-managed-960.9c6a6482b1.webp'],
    [1280, '/img/service-managed-1280.d7ba4fdbb1.webp'],
    [1640, '/img/service-managed-1640.f46aad4ba9.webp'],
    [2000, '/img/service-managed-2000.f1452baf4f.webp'],
  ],
};

export const serviceSecurity: Photo = {
  width: 2000,
  height: 1334,
  srcs: [
    [480, '/img/service-security-480.fce0de4ec3.webp'],
    [720, '/img/service-security-720.87d55ee707.webp'],
    [960, '/img/service-security-960.cfc5b346cf.webp'],
    [1280, '/img/service-security-1280.14b5271c7d.webp'],
    [1640, '/img/service-security-1640.9f4889f90c.webp'],
    [2000, '/img/service-security-2000.3ec184126f.webp'],
  ],
};

export const serviceSupport: Photo = {
  width: 2000,
  height: 1125,
  srcs: [
    [480, '/img/service-support-480.605c684bc5.webp'],
    [720, '/img/service-support-720.2f2a59299e.webp'],
    [960, '/img/service-support-960.4bbd691466.webp'],
    [1280, '/img/service-support-1280.d65eedd3f2.webp'],
    [1640, '/img/service-support-1640.f70c01e443.webp'],
    [2000, '/img/service-support-2000.7628b53c0d.webp'],
  ],
};

export const lifeCheer: Photo = {
  width: 2200,
  height: 1467,
  srcs: [
    [640, '/img/life-cheer-640.f9c563db35.webp'],
    [960, '/img/life-cheer-960.704258354e.webp'],
    [1280, '/img/life-cheer-1280.c1bc6b609d.webp'],
    [1640, '/img/life-cheer-1640.aa44e20ef7.webp'],
    [2200, '/img/life-cheer-2200.19719b3624.webp'],
  ],
};

export const lifeDesk: Photo = {
  width: 2200,
  height: 1238,
  srcs: [
    [640, '/img/life-desk-640.1826488072.webp'],
    [960, '/img/life-desk-960.a132349f40.webp'],
    [1280, '/img/life-desk-1280.6c1efddceb.webp'],
    [1640, '/img/life-desk-1640.61057212b0.webp'],
    [2200, '/img/life-desk-2200.a4c92c64b9.webp'],
  ],
};

export const lifeScreen: Photo = {
  width: 2200,
  height: 1238,
  srcs: [
    [640, '/img/life-screen-640.efeab4f1ee.webp'],
    [960, '/img/life-screen-960.6ccb6d35fd.webp'],
    [1280, '/img/life-screen-1280.9e6069c4ff.webp'],
    [1640, '/img/life-screen-1640.16cfe96be7.webp'],
    [2200, '/img/life-screen-2200.fdf658f500.webp'],
  ],
};

export const lifeTeam: Photo = {
  width: 1600,
  height: 900,
  srcs: [
    [640, '/img/life-team-640.7e4611b834.webp'],
    [960, '/img/life-team-960.aef548dd41.webp'],
    [1280, '/img/life-team-1280.8a4de97a15.webp'],
    [1600, '/img/life-team-1600.bd2b0c979c.webp'],
  ],
};

export const filmCloud: Photo = {
  width: 1600,
  height: 900,
  srcs: [
    [640, '/img/film-cloud-640.cab2e0b037.webp'],
    [960, '/img/film-cloud-960.407d418ade.webp'],
    [1440, '/img/film-cloud-1440.873249d346.webp'],
  ],
};

export const filmData: Photo = {
  width: 1600,
  height: 900,
  srcs: [
    [640, '/img/film-data-640.74cac85476.webp'],
    [960, '/img/film-data-960.f6e7602630.webp'],
    [1440, '/img/film-data-1440.eb55fd1da2.webp'],
  ],
};

export const filmDesk: Photo = {
  width: 1280,
  height: 720,
  srcs: [
    [640, '/img/film-desk-640.ea1e31c5d6.webp'],
    [960, '/img/film-desk-960.b08cbf7e8e.webp'],
    [1280, '/img/film-desk-1280.1c93728c1d.webp'],
  ],
};

export const filmOffice: Photo = {
  width: 1440,
  height: 810,
  srcs: [
    [640, '/img/film-office-640.697a2b930f.webp'],
    [960, '/img/film-office-960.fd85b7336a.webp'],
    [1440, '/img/film-office-1440.907ca410ec.webp'],
  ],
};

export const filmSecurity: Photo = {
  width: 1600,
  height: 900,
  srcs: [
    [640, '/img/film-security-640.9c00408e45.webp'],
    [960, '/img/film-security-960.3b66113815.webp'],
    [1440, '/img/film-security-1440.8b17db175a.webp'],
  ],
};

export const industryBank: Photo = {
  width: 1400,
  height: 2100,
  srcs: [
    [400, '/img/industry-bank-400.7616c87f30.webp'],
    [600, '/img/industry-bank-600.7d8e26eca9.webp'],
    [800, '/img/industry-bank-800.3f03b35282.webp'],
    [1200, '/img/industry-bank-1200.c575f24a73.webp'],
  ],
};

export const industryFactory: Photo = {
  width: 1400,
  height: 2100,
  srcs: [
    [400, '/img/industry-factory-400.362a75f60e.webp'],
    [600, '/img/industry-factory-600.44c1ddff5d.webp'],
    [800, '/img/industry-factory-800.4a62047ec4.webp'],
    [1200, '/img/industry-factory-1200.3d26b7f3bf.webp'],
  ],
};

export const industryFinance: Photo = {
  width: 1400,
  height: 2013,
  srcs: [
    [400, '/img/industry-finance-400.2fab670894.webp'],
    [600, '/img/industry-finance-600.c8e0723112.webp'],
    [800, '/img/industry-finance-800.9c4960813e.webp'],
    [1200, '/img/industry-finance-1200.1b439ce011.webp'],
  ],
};

export const industryGovernment: Photo = {
  width: 1400,
  height: 2100,
  srcs: [
    [400, '/img/industry-government-400.48f04f3db1.webp'],
    [600, '/img/industry-government-600.ca084c60b8.webp'],
    [800, '/img/industry-government-800.e08dc35f78.webp'],
    [1200, '/img/industry-government-1200.4111cb3af4.webp'],
  ],
};

export const industryHealth: Photo = {
  width: 1030,
  height: 1463,
  srcs: [
    [400, '/img/industry-health-400.daa9314e62.webp'],
    [600, '/img/industry-health-600.d7ce91dfe4.webp'],
    [800, '/img/industry-health-800.64110d7451.webp'],
    [1030, '/img/industry-health-1030.b4c333504b.webp'],
  ],
};

export const industryLogistics: Photo = {
  width: 1400,
  height: 1695,
  srcs: [
    [400, '/img/industry-logistics-400.5a43ce676d.webp'],
    [600, '/img/industry-logistics-600.919e1b4e4f.webp'],
    [800, '/img/industry-logistics-800.f44d8f796e.webp'],
    [1200, '/img/industry-logistics-1200.6538061f52.webp'],
  ],
};

export const industryProfessional: Photo = {
  width: 1400,
  height: 2099,
  srcs: [
    [400, '/img/industry-professional-400.be4fd979fb.webp'],
    [600, '/img/industry-professional-600.f55227312f.webp'],
    [800, '/img/industry-professional-800.1b62b9edf9.webp'],
    [1200, '/img/industry-professional-1200.842742e74e.webp'],
  ],
};

export const industryProperty: Photo = {
  width: 1400,
  height: 2100,
  srcs: [
    [400, '/img/industry-property-400.fcb5d5926f.webp'],
    [600, '/img/industry-property-600.26d5abcce6.webp'],
    [800, '/img/industry-property-800.0abc5e3abc.webp'],
    [1200, '/img/industry-property-1200.1e37f9b47a.webp'],
  ],
};

export const industryRetail: Photo = {
  width: 1400,
  height: 2100,
  srcs: [
    [400, '/img/industry-retail-400.84df2421e6.webp'],
    [600, '/img/industry-retail-600.dc854aa613.webp'],
    [800, '/img/industry-retail-800.2910dd2741.webp'],
    [1200, '/img/industry-retail-1200.cb5522d4fb.webp'],
  ],
};

export const homeOfficeDubai: Photo = {
  width: 2000,
  height: 1356,
  srcs: [
    [480, '/img/home-office-dubai-480.4a1ce4334c.webp'],
    [720, '/img/home-office-dubai-720.392a74bdd1.webp'],
    [960, '/img/home-office-dubai-960.8e67828496.webp'],
    [1280, '/img/home-office-dubai-1280.55042b1455.webp'],
    [1600, '/img/home-office-dubai-1600.d05f516557.webp'],
    [2000, '/img/home-office-dubai-2000.8ea60e7140.webp'],
  ],
};

export const whyAnalyst: Photo = {
  width: 900,
  height: 675,
  srcs: [
    [480, '/img/why-analyst-480.d98cdb37f9.webp'],
    [720, '/img/why-analyst-720.0f6722c9a5.webp'],
    [900, '/img/why-analyst-900.f44c83650d.webp'],
  ],
};

export const whyTechnician: Photo = {
  width: 900,
  height: 1350,
  srcs: [
    [480, '/img/why-technician-480.e8b16eb984.webp'],
    [720, '/img/why-technician-720.243171cacb.webp'],
    [900, '/img/why-technician-900.64b9d932eb.webp'],
  ],
};

export const teamAbizerBharmal: Photo = {
  width: 1082,
  height: 1454,
  srcs: [
    [160, '/img/team-abizer-bharmal-160.93d2f3e1f1.webp'],
    [320, '/img/team-abizer-bharmal-320.545347abc8.webp'],
    [480, '/img/team-abizer-bharmal-480.30dcc5f747.webp'],
    [640, '/img/team-abizer-bharmal-640.ca4c216067.webp'],
    [960, '/img/team-abizer-bharmal-960.42aa5eb2b2.webp'],
  ],
};

export const teamAliasgarRajkotwala: Photo = {
  width: 1082,
  height: 1454,
  srcs: [
    [160, '/img/team-aliasgar-rajkotwala-160.a7737a5e13.webp'],
    [320, '/img/team-aliasgar-rajkotwala-320.9b4c9064fb.webp'],
    [480, '/img/team-aliasgar-rajkotwala-480.b03bff55a9.webp'],
    [640, '/img/team-aliasgar-rajkotwala-640.2bd473a3cc.webp'],
    [960, '/img/team-aliasgar-rajkotwala-960.184252ce09.webp'],
  ],
};

export const teamAmitPandey: Photo = {
  width: 1254,
  height: 1254,
  srcs: [
    [160, '/img/team-amit-pandey-160.2b2c7f0d2c.webp'],
    [320, '/img/team-amit-pandey-320.159df19728.webp'],
    [480, '/img/team-amit-pandey-480.34cddb06ec.webp'],
    [640, '/img/team-amit-pandey-640.a1b403107d.webp'],
    [960, '/img/team-amit-pandey-960.852b777cc4.webp'],
  ],
};

export const teamGorbachevAnthony: Photo = {
  width: 1254,
  height: 1254,
  srcs: [
    [160, '/img/team-gorbachev-anthony-160.87bd9791f6.webp'],
    [320, '/img/team-gorbachev-anthony-320.1e704bc064.webp'],
    [480, '/img/team-gorbachev-anthony-480.eb0fd34a99.webp'],
    [640, '/img/team-gorbachev-anthony-640.07995c1c64.webp'],
    [960, '/img/team-gorbachev-anthony-960.6c212b1c9c.webp'],
  ],
};

export const teamMoizGhadiali: Photo = {
  width: 1304,
  height: 1206,
  srcs: [
    [160, '/img/team-moiz-ghadiali-160.11cb1fe2a8.webp'],
    [320, '/img/team-moiz-ghadiali-320.38ad9a5e38.webp'],
    [480, '/img/team-moiz-ghadiali-480.1baa573bef.webp'],
    [640, '/img/team-moiz-ghadiali-640.ef6694dbc0.webp'],
    [960, '/img/team-moiz-ghadiali-960.0def1a033e.webp'],
  ],
};

export const teamNaushad: Photo = {
  width: 1254,
  height: 1254,
  srcs: [
    [160, '/img/team-naushad-160.b9ed707dce.webp'],
    [320, '/img/team-naushad-320.026e1a1829.webp'],
    [480, '/img/team-naushad-480.157d12faf4.webp'],
    [640, '/img/team-naushad-640.f9409ad815.webp'],
    [960, '/img/team-naushad-960.cda38e8bd1.webp'],
  ],
};

export const teamViralShah: Photo = {
  width: 1254,
  height: 1254,
  srcs: [
    [160, '/img/team-viral-shah-160.ad99be4757.webp'],
    [320, '/img/team-viral-shah-320.bc8cd77da6.webp'],
    [480, '/img/team-viral-shah-480.5f0392dff8.webp'],
    [640, '/img/team-viral-shah-640.c5589e3808.webp'],
    [960, '/img/team-viral-shah-960.fbf4f51ca2.webp'],
  ],
};

export const teamYusufLaxmidhar: Photo = {
  width: 1254,
  height: 1254,
  srcs: [
    [160, '/img/team-yusuf-laxmidhar-160.3a34261f0b.webp'],
    [320, '/img/team-yusuf-laxmidhar-320.91d94a382f.webp'],
    [480, '/img/team-yusuf-laxmidhar-480.a010e4ae56.webp'],
    [640, '/img/team-yusuf-laxmidhar-640.31371ef3c8.webp'],
    [960, '/img/team-yusuf-laxmidhar-960.961f712bee.webp'],
  ],
};

export const iggLogoOnDark: Photo = {
  width: 1200,
  height: 846,
  srcs: [
    [120, '/img/igg-logo-on-dark-120.12a6a6e3d1.webp'],
    [180, '/img/igg-logo-on-dark-180.a7d65ead72.webp'],
    [240, '/img/igg-logo-on-dark-240.c940b911fa.webp'],
    [360, '/img/igg-logo-on-dark-360.0a7524a6bb.webp'],
  ],
};

export const iggLogo: Photo = {
  width: 1200,
  height: 846,
  srcs: [
    [120, '/img/igg-logo-120.50ab1c52a7.webp'],
    [180, '/img/igg-logo-180.a0e205ab4a.webp'],
    [240, '/img/igg-logo-240.a4ec1de2cf.webp'],
    [360, '/img/igg-logo-360.e7b28a6e07.webp'],
  ],
};
