import { webview } from '@kit.ArkWeb';
import { hilog } from '@kit.PerformanceAnalysisKit';
import sensor from '@ohos.sensor';

const DOMAIN = 0xB0;
const TAG = 'BoringGame';
const SHAKE_THRESHOLD = 28;
const SHAKE_COOLDOWN_MS = 1000;

@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController();
  private readonly pageUrl = $rawfile('web/index.html');
  private lastShakeAt: number = 0;

  @State pageReady: boolean = false;
  @State loadError: string = '';

  aboutToAppear(): void {
    this.startShakeWatch();
  }

  aboutToDisappear(): void {
    this.stopShakeWatch();
  }

  private notifyWeb(eventName: string): void {
    if (!this.pageReady) {
      return;
    }

    this.controller.runJavaScript(
      `window.dispatchEvent(new Event('${eventName}'));`,
      (error) => {
        if (error) {
          hilog.error(DOMAIN, TAG, `runJavaScript failed: ${JSON.stringify(error)}`);
        }
      }
    );
  }

  private bootstrapRuntime(): void {
    this.controller.runJavaScript(
      `window.__BORINGGAME_RUNTIME__ = {
        containerMode: 'harmony-shell',
        nativeShakeAvailable: true
      };`,
      (error) => {
        if (error) {
          hilog.error(DOMAIN, TAG, `bootstrapRuntime failed: ${JSON.stringify(error)}`);
          return;
        }

        hilog.info(DOMAIN, TAG, 'bootstrapRuntime success');
      }
    );
  }

  private inspectWebState(label: string): void {
    if (!this.pageReady) {
      return;
    }

    this.controller.runJavaScript(
      `JSON.stringify({
        label: '${label}',
        href: window.location.href,
        readyState: document.readyState,
        bodyLength: document.body?.innerHTML?.length ?? -1,
        rootLength: document.getElementById('root')?.innerHTML?.length ?? -1,
        hasCanvas: !!document.querySelector('canvas'),
        title: document.title
      })`,
      (error, result) => {
        if (error) {
          hilog.error(DOMAIN, TAG, `inspectWebState failed: ${JSON.stringify(error)}`);
          return;
        }
        hilog.info(DOMAIN, TAG, `inspectWebState: ${result}`);
      }
    );
  }

  private startShakeWatch(): void {
    try {
      sensor.on(sensor.SensorId.ACCELEROMETER, (data: sensor.AccelerometerResponse) => {
        if (!this.pageReady) {
          return;
        }

        const x = data?.x ?? 0;
        const y = data?.y ?? 0;
        const z = data?.z ?? 0;
        const magnitude = Math.abs(x) + Math.abs(y) + Math.abs(z);
        const now = Date.now();

        if (magnitude < SHAKE_THRESHOLD || now - this.lastShakeAt < SHAKE_COOLDOWN_MS) {
          return;
        }

        this.lastShakeAt = now;
        this.notifyWeb('boringgame:shake');
      }, {
        interval: 100000000
      });
    } catch (error) {
      hilog.warn(DOMAIN, TAG, `Accelerometer unavailable: ${JSON.stringify(error)}`);
    }
  }

  private stopShakeWatch(): void {
    try {
      sensor.off(sensor.SensorId.ACCELEROMETER);
    } catch (error) {
      hilog.warn(DOMAIN, TAG, `Failed to stop accelerometer: ${JSON.stringify(error)}`);
    }
  }

  build() {
    Stack({ alignContent: Alignment.Center }) {
      Web({ src: this.pageUrl, controller: this.controller })
        .width('100%')
        .height('100%')
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(true)
        .onPageBegin((event) => {
          hilog.info(DOMAIN, TAG, `onPageBegin: ${event.url}`);
        })
        .onPageEnd(() => {
          this.pageReady = true;
          this.loadError = '';
          hilog.info(DOMAIN, TAG, 'onPageEnd');
          this.bootstrapRuntime();
          this.inspectWebState('page-end');
          this.notifyWeb('boringgame:native-ready');
          this.inspectWebState('native-ready');
        })
        .onErrorReceive((event) => {
          this.loadError = '本地 Web 资源尚未同步，请先执行同步脚本。';
          hilog.error(DOMAIN, TAG, `Web load error: ${JSON.stringify(event)}`);
        });

      if (this.loadError.length > 0) {
        Column({ space: 12 }) {
          Text('摇骰子资源加载失败')
            .fontSize(28)
            .fontWeight(FontWeight.Bold)
            .fontColor(Color.White)
          Text(this.loadError)
            .fontSize(16)
            .fontColor('#D4D4D8')
            .textAlign(TextAlign.Center)
          Text('完成同步后重新运行应用即可。')
            .fontSize(14)
            .fontColor('#A1A1AA')
        }
        .width('80%')
        .padding(24)
        .borderRadius(24)
        .backgroundColor('#18181B')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#09090B')
    .expandSafeArea([SafeAreaType.SYSTEM], [SafeAreaEdge.TOP, SafeAreaEdge.BOTTOM])
  }
}
