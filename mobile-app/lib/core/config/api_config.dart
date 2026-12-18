import 'package:dio/dio.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../constants/app_constants.dart';

class ApiConfig {
  static Dio createDio() {
    final dio = Dio(
      BaseOptions(
        baseUrl: AppConstants.apiBaseUrl,
        connectTimeout: AppConstants.apiTimeout,
        receiveTimeout: AppConstants.apiTimeout,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );

    // Add interceptors
    dio.interceptors.add(AuthInterceptor());
    dio.interceptors.add(LoggingInterceptor());

    return dio;
  }
}

/// Automatically adds Firebase ID token to requests
class AuthInterceptor extends Interceptor {
  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    try {
      final user = FirebaseAuth.instance.currentUser;
      if (user != null) {
        final token = await user.getIdToken();
        options.headers['Authorization'] = 'Bearer $token';
      }
    } catch (e) {
      print('Error getting Firebase token: $e');
    }

    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    // Handle token expiration
    if (err.response?.statusCode == 401) {
      // Token expired, refresh it
      _refreshToken(err, handler);
      return;
    }

    handler.next(err);
  }

  Future<void> _refreshToken(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    try {
      final user = FirebaseAuth.instance.currentUser;
      if (user != null) {
        // Force refresh token
        await user.getIdToken(true);
        
        // Retry the request
        final options = err.requestOptions;
        final token = await user.getIdToken();
        options.headers['Authorization'] = 'Bearer $token';
        
        final dio = Dio();
        final response = await dio.fetch(options);
        handler.resolve(response);
        return;
      }
    } catch (e) {
      print('Error refreshing token: $e');
    }

    handler.next(err);
  }
}

/// Logs API requests and responses in debug mode
class LoggingInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    print('🌐 API Request: ${options.method} ${options.path}');
    if (options.data != null) {
      print('📤 Data: ${options.data}');
    }
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    print('✅ API Response: ${response.statusCode} ${response.requestOptions.path}');
    print('📥 Data: ${response.data}');
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    print('❌ API Error: ${err.response?.statusCode} ${err.requestOptions.path}');
    print('💥 Message: ${err.message}');
    if (err.response?.data != null) {
      print('📛 Error Data: ${err.response?.data}');
    }
    handler.next(err);
  }
}
