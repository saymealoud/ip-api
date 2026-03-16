import { getFlag } from './utils'
import { CORS_HEADERS } from './config'

export default {
  fetch(request) {
    // 处理 OPTIONS 预检请求，支持浏览器跨域调用
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS })
    }

    const ip =
      request.headers.get('cf-connecting-ipv6') ||
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-real-ip')

    // ip 获取失败时返回 400
    if (!ip) {
      return new Response('Unable to determine IP address', {
        status: 400,
        headers: CORS_HEADERS,
      })
    }

    const { pathname } = new URL(request.url)
    console.log(ip, pathname)

    if (pathname === '/geo') {
      const country = request.cf?.country || request.headers.get('cf-ipcountry')
      const colo = request.headers.get('cf-ray')?.split('-')[1]
      const geo = {
        ip,
        city: request.cf?.city || request.headers.get('cf-ipcity'),
        country,
        flag: country ? getFlag(country) : undefined,
        countryRegion: request.cf?.region || request.headers.get('cf-region'),
        region: request.cf?.colo || colo,
        latitude: request.cf?.latitude || request.headers.get('cf-iplatitude'),
        longitude: request.cf?.longitude || request.headers.get('cf-iplongitude'),
        asOrganization: request.cf?.asOrganization || request.headers.get('x-asn'),
      }
      console.log(geo)
      return Response.json(geo, {
        headers: {
          ...CORS_HEADERS,
          'x-client-ip': ip,
        },
      })
    }

    return new Response(ip, {
      headers: {
        ...CORS_HEADERS,
        'x-client-ip': ip,
      },
    })
  },
}
